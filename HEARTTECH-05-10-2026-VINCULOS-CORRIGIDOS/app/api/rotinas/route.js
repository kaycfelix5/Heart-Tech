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
        { success: false, error: "Você não possui acesso às rotinas deste portador." },
        { status: 403 }
      );
    }

    let result;

    if (portadorId) {
      result = await pool.query(
        `
        SELECT id, portador_id, hora, titulo, concluida, criado_em
        FROM rotinas
        WHERE portador_id = $1
        ORDER BY hora ASC, id ASC
        `,
        [portadorId]
      );
    } else if (auth.session.role === "administrador") {
      result = await pool.query(`
        SELECT id, portador_id, hora, titulo, concluida, criado_em
        FROM rotinas
        ORDER BY portador_id ASC, hora ASC, id ASC
      `);
    } else {
      const ids = await listarPortadoresAcessiveis(auth.session);
      if (ids.length === 0) {
        return NextResponse.json({ success: true, rotinas: [] });
      }

      result = await pool.query(
        `
        SELECT id, portador_id, hora, titulo, concluida, criado_em
        FROM rotinas
        WHERE portador_id = ANY($1::bigint[])
        ORDER BY portador_id ASC, hora ASC, id ASC
        `,
        [ids]
      );
    }

    const rotinas = result.rows.map((rotina) => ({
      id: String(rotina.id),
      portadorId: String(rotina.portador_id),
      hora: rotina.hora,
      titulo: rotina.titulo,
      concluida: rotina.concluida,
      criadoEm: rotina.criado_em,
    }));

    return NextResponse.json({ success: true, rotinas });
  } catch (error) {
    console.error("Erro ao buscar rotinas:", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar rotinas." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = requireSession(request);
  if (!auth.ok) return auth.response;

  try {
    const data = await request.json();
    const portadorId = parsePositiveId(data.portadorId);
    const { hora, titulo } = data;

    if (!portadorId || !hora || !titulo?.trim()) {
      return NextResponse.json(
        { success: false, error: "Portador, horário e título são obrigatórios." },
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

    const result = await pool.query(
      `
      INSERT INTO rotinas (portador_id, hora, titulo, concluida)
      VALUES ($1, $2, $3, FALSE)
      RETURNING id, portador_id, hora, titulo, concluida, criado_em
      `,
      [portadorId, String(hora).trim(), titulo.trim()]
    );

    const rotina = result.rows[0];

    return NextResponse.json(
      {
        success: true,
        rotina: {
          id: String(rotina.id),
          portadorId: String(rotina.portador_id),
          hora: rotina.hora,
          titulo: rotina.titulo,
          concluida: rotina.concluida,
          criadoEm: rotina.criado_em,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao criar rotina:", error);

    if (error.code === "23505") {
      return NextResponse.json(
        { success: false, error: "Essa rotina já está cadastrada para esse horário." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Erro ao criar rotina." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const auth = requireSession(request);
  if (!auth.ok) return auth.response;

  try {
    const data = await request.json();
    const id = parsePositiveId(data.id);
    const { hora, titulo, concluida } = data;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID da rotina é obrigatório." },
        { status: 400 }
      );
    }

    const atual = await pool.query(
      `SELECT id, portador_id, hora, titulo, concluida FROM rotinas WHERE id = $1 LIMIT 1`,
      [id]
    );

    if (atual.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Rotina não encontrada." },
        { status: 404 }
      );
    }

    const rotinaAtual = atual.rows[0];

    if (!(await podeAcessarPortador(auth.session, rotinaAtual.portador_id))) {
      return NextResponse.json(
        { success: false, error: "Você não possui permissão para alterar esta rotina." },
        { status: 403 }
      );
    }

    const novaHora = hora !== undefined ? String(hora).trim() : rotinaAtual.hora;
    const novoTitulo = titulo !== undefined ? String(titulo).trim() : rotinaAtual.titulo;
    const novaConcluida =
      concluida !== undefined ? Boolean(concluida) : rotinaAtual.concluida;

    if (!novaHora || !novoTitulo) {
      return NextResponse.json(
        { success: false, error: "Horário e título não podem ficar vazios." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      UPDATE rotinas
      SET hora = $1, titulo = $2, concluida = $3
      WHERE id = $4
      RETURNING id, portador_id, hora, titulo, concluida, criado_em
      `,
      [novaHora, novoTitulo, novaConcluida, id]
    );

    const rotina = result.rows[0];

    return NextResponse.json({
      success: true,
      rotina: {
        id: String(rotina.id),
        portadorId: String(rotina.portador_id),
        hora: rotina.hora,
        titulo: rotina.titulo,
        concluida: rotina.concluida,
        criadoEm: rotina.criado_em,
      },
    });
  } catch (error) {
    console.error("Erro ao atualizar rotina:", error);

    if (error.code === "23505") {
      return NextResponse.json(
        { success: false, error: "Já existe uma rotina com esse horário e título." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Erro ao atualizar rotina." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const auth = requireSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = parsePositiveId(body.id);

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID da rotina é obrigatório." },
        { status: 400 }
      );
    }

    const atual = await pool.query(
      `SELECT id, portador_id FROM rotinas WHERE id = $1 LIMIT 1`,
      [id]
    );

    if (atual.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Rotina não encontrada." },
        { status: 404 }
      );
    }

    if (!(await podeAcessarPortador(auth.session, atual.rows[0].portador_id))) {
      return NextResponse.json(
        { success: false, error: "Você não possui permissão para excluir esta rotina." },
        { status: 403 }
      );
    }

    await pool.query(`DELETE FROM rotinas WHERE id = $1`, [id]);

    return NextResponse.json({
      success: true,
      deletedId: String(id),
    });
  } catch (error) {
    console.error("Erro ao excluir rotina:", error);
    return NextResponse.json(
      { success: false, error: "Erro ao excluir rotina." },
      { status: 500 }
    );
  }
}
