import { NextResponse } from "next/server";
import pool from "@/app/lib/db";
import { requireSession } from "@/app/lib/auth";
import {
  listarPortadoresAcessiveis,
  parsePositiveId,
  podeAcessarPortador,
} from "@/app/lib/portador-access";

export async function GET(request) {
  const auth = requireSession(request);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const rawPortadorId = searchParams.get("portadorId");
    const portadorId = rawPortadorId ? parsePositiveId(rawPortadorId) : null;

    if (rawPortadorId && !portadorId) {
      return NextResponse.json(
        { success: false, error: "ID de portador inválido." },
        { status: 400 }
      );
    }

    if (portadorId && !(await podeAcessarPortador(auth.session, portadorId))) {
      return NextResponse.json(
        { success: false, error: "Você não possui acesso às mensagens deste portador." },
        { status: 403 }
      );
    }

    let result;

    if (portadorId) {
      result = await pool.query(
        `
        SELECT
          id,
          portador_id AS "portadorId",
          texto,
          hora,
          criado_em AS "criadoEm"
        FROM mensagens
        WHERE portador_id = $1
        ORDER BY criado_em ASC
        `,
        [portadorId]
      );
    } else if (auth.session.role === "administrador") {
      result = await pool.query(`
        SELECT
          id,
          portador_id AS "portadorId",
          texto,
          hora,
          criado_em AS "criadoEm"
        FROM mensagens
        ORDER BY criado_em ASC
      `);
    } else {
      const ids = await listarPortadoresAcessiveis(auth.session);
      if (ids.length === 0) {
        return NextResponse.json({ success: true, mensagens: [] });
      }

      result = await pool.query(
        `
        SELECT
          id,
          portador_id AS "portadorId",
          texto,
          hora,
          criado_em AS "criadoEm"
        FROM mensagens
        WHERE portador_id = ANY($1::bigint[])
        ORDER BY criado_em ASC
        `,
        [ids]
      );
    }

    return NextResponse.json({
      success: true,
      mensagens: result.rows,
    });
  } catch (error) {
    console.error("ERRO AO BUSCAR MENSAGENS:", error);
    return NextResponse.json(
      { success: false, error: "Não foi possível carregar as mensagens." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = requireSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const portadorId = parsePositiveId(body.portadorId);
    const texto = String(body.texto || "").trim();

    if (!portadorId || !texto) {
      return NextResponse.json(
        { success: false, error: "Portador e mensagem são obrigatórios." },
        { status: 400 }
      );
    }

    const portador = await pool.query(
      `SELECT id FROM portadores WHERE id = $1 LIMIT 1`,
      [portadorId]
    );

    if (portador.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Portador não encontrado." },
        { status: 404 }
      );
    }

    if (!(await podeAcessarPortador(auth.session, portadorId))) {
      return NextResponse.json(
        { success: false, error: "Você não possui permissão para este portador." },
        { status: 403 }
      );
    }

    const agora = new Date();
    const hora = agora.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });

    const result = await pool.query(
      `
      INSERT INTO mensagens (portador_id, texto, hora)
      VALUES ($1, $2, $3)
      ON CONFLICT (portador_id, texto, hora)
      DO NOTHING
      RETURNING
        id,
        portador_id AS "portadorId",
        texto,
        hora,
        criado_em AS "criadoEm"
      `,
      [portadorId, texto, hora]
    );

    let mensagem = result.rows[0];

    if (!mensagem) {
      const existente = await pool.query(
        `
        SELECT
          id,
          portador_id AS "portadorId",
          texto,
          hora,
          criado_em AS "criadoEm"
        FROM mensagens
        WHERE portador_id = $1
          AND texto = $2
          AND hora = $3
        LIMIT 1
        `,
        [portadorId, texto, hora]
      );
      mensagem = existente.rows[0];
    }

    return NextResponse.json({
      success: true,
      mensagem,
    });
  } catch (error) {
    console.error("ERRO AO ENVIAR MENSAGEM:", error);
    return NextResponse.json(
      { success: false, error: "Não foi possível enviar a mensagem." },
      { status: 500 }
    );
  }
}
