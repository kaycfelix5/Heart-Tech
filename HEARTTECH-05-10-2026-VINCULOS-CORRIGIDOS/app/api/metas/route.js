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
        { success: false, error: "Você não possui acesso às metas deste portador." },
        { status: 403 }
      );
    }

    let result;

    if (portadorId) {
      result = await pool.query(
        `
        SELECT id, portador_id, titulo, progresso, criado_em
        FROM metas
        WHERE portador_id = $1
        ORDER BY id ASC
        `,
        [portadorId]
      );
    } else if (auth.session.role === "administrador") {
      result = await pool.query(`
        SELECT id, portador_id, titulo, progresso, criado_em
        FROM metas
        ORDER BY portador_id ASC, id ASC
      `);
    } else {
      const ids = await listarPortadoresAcessiveis(auth.session);
      if (ids.length === 0) {
        return NextResponse.json({ success: true, metas: [] });
      }

      result = await pool.query(
        `
        SELECT id, portador_id, titulo, progresso, criado_em
        FROM metas
        WHERE portador_id = ANY($1::bigint[])
        ORDER BY portador_id ASC, id ASC
        `,
        [ids]
      );
    }

    const metas = result.rows.map((meta) => ({
      id: String(meta.id),
      portadorId: String(meta.portador_id),
      titulo: meta.titulo,
      progresso: Number(meta.progresso) || 0,
      criadoEm: meta.criado_em,
    }));

    return NextResponse.json({ success: true, metas });
  } catch (error) {
    console.error("Erro ao buscar metas:", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar metas." },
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
    const { titulo, progresso = 0 } = data;

    if (!portadorId || !titulo?.trim()) {
      return NextResponse.json(
        { success: false, error: "Portador e título da meta são obrigatórios." },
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

    const progressoSeguro = Math.min(100, Math.max(0, Number(progresso) || 0));

    const result = await pool.query(
      `
      INSERT INTO metas (portador_id, titulo, progresso)
      VALUES ($1, $2, $3)
      RETURNING id, portador_id, titulo, progresso, criado_em
      `,
      [portadorId, titulo.trim(), progressoSeguro]
    );

    const meta = result.rows[0];

    return NextResponse.json(
      {
        success: true,
        meta: {
          id: String(meta.id),
          portadorId: String(meta.portador_id),
          titulo: meta.titulo,
          progresso: Number(meta.progresso) || 0,
          criadoEm: meta.criado_em,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao criar meta:", error);

    if (error.code === "23505") {
      return NextResponse.json(
        { success: false, error: "Essa meta já está cadastrada para esse portador." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Erro ao criar meta." },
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
    const { titulo, progresso } = data;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID da meta é obrigatório." },
        { status: 400 }
      );
    }

    const atual = await pool.query(
      `SELECT id, portador_id, titulo, progresso FROM metas WHERE id = $1 LIMIT 1`,
      [id]
    );

    if (atual.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Meta não encontrada." },
        { status: 404 }
      );
    }

    const metaAtual = atual.rows[0];

    if (!(await podeAcessarPortador(auth.session, metaAtual.portador_id))) {
      return NextResponse.json(
        { success: false, error: "Você não possui permissão para alterar esta meta." },
        { status: 403 }
      );
    }

    const novoTitulo = titulo !== undefined ? String(titulo).trim() : metaAtual.titulo;
    if (!novoTitulo) {
      return NextResponse.json(
        { success: false, error: "O título da meta não pode ficar vazio." },
        { status: 400 }
      );
    }

    let novoProgresso =
      progresso !== undefined ? Number(progresso) : Number(metaAtual.progresso);
    novoProgresso = Math.min(100, Math.max(0, novoProgresso || 0));

    const result = await pool.query(
      `
      UPDATE metas
      SET titulo = $1, progresso = $2
      WHERE id = $3
      RETURNING id, portador_id, titulo, progresso, criado_em
      `,
      [novoTitulo, novoProgresso, id]
    );

    const meta = result.rows[0];

    return NextResponse.json({
      success: true,
      meta: {
        id: String(meta.id),
        portadorId: String(meta.portador_id),
        titulo: meta.titulo,
        progresso: Number(meta.progresso) || 0,
        criadoEm: meta.criado_em,
      },
    });
  } catch (error) {
    console.error("Erro ao atualizar meta:", error);

    if (error.code === "23505") {
      return NextResponse.json(
        { success: false, error: "Essa meta já existe para esse portador." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Erro ao atualizar meta." },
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
        { success: false, error: "ID da meta é obrigatório." },
        { status: 400 }
      );
    }

    const atual = await pool.query(
      `SELECT id, portador_id FROM metas WHERE id = $1 LIMIT 1`,
      [id]
    );

    if (atual.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Meta não encontrada." },
        { status: 404 }
      );
    }

    if (!(await podeAcessarPortador(auth.session, atual.rows[0].portador_id))) {
      return NextResponse.json(
        { success: false, error: "Você não possui permissão para excluir esta meta." },
        { status: 403 }
      );
    }

    await pool.query(`DELETE FROM metas WHERE id = $1`, [id]);

    return NextResponse.json({
      success: true,
      deletedId: String(id),
    });
  } catch (error) {
    console.error("Erro ao excluir meta:", error);
    return NextResponse.json(
      { success: false, error: "Erro ao excluir meta." },
      { status: 500 }
    );
  }
}
