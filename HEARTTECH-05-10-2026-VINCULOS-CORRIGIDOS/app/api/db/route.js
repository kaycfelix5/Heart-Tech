import { NextResponse } from "next/server";
import pool from "@/app/lib/db";
import { requireSession } from "@/app/lib/auth";

export async function GET(request) {
  const auth = requireSession(request);
  if (!auth.ok) return auth.response;

  const isAdmin = auth.session.role === "administrador";
  if (!isAdmin) {
    return NextResponse.json({
      users: [],
      portadores: [],
      disponiveis: [],
      logs: [],
    });
  }

  try {
    const [pgUsers, pgLogs, pgPortadores, pgDisponiveis] = await Promise.all([
      pool.query(`
        SELECT
          id,
          name,
          email,
          phone,
          birth_date AS "birthDate",
          role,
          created_at AS "createdAt"
        FROM users
        ORDER BY id ASC
      `),
      pool.query(`
        SELECT
          id,
          time,
          type,
          user_name AS "user",
          action,
          level,
          criado_em AS "criadoEm"
        FROM logs
        ORDER BY id DESC
        LIMIT 50
      `),
      pool.query(`
        SELECT
          p.id,
          p.user_id AS "userId",
          p.device_id AS "deviceId",
          p.nome,
          p.idade,
          p.condicao,
          p.humor,
          p.humor_emoji AS "humorEmoji",
          p.local,
          p.distancia_metros AS "distanciaMetros",
          p.geofence_max AS "geofenceMax",
          p.bateria
        FROM portadores p
        ORDER BY p.nome ASC
      `),
      pool.query(`
        SELECT
          p.id,
          p.user_id AS "userId",
          p.device_id AS "deviceId",
          p.nome,
          p.idade,
          p.condicao,
          p.local,
          p.geofence_max AS "geofenceMax",
          p.bateria
        FROM portadores p
        LEFT JOIN acompanhante_portador ap
          ON ap.portador_id = p.id
        WHERE ap.portador_id IS NULL
        ORDER BY p.nome ASC
      `),
    ]);

    return NextResponse.json({
      users: pgUsers.rows || [],
      portadores: pgPortadores.rows || [],
      disponiveis: pgDisponiveis.rows || [],
      logs: pgLogs.rows || [],
    });
  } catch (error) {
    console.error("Erro ao carregar dados administrativos:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Não foi possível carregar os dados administrativos.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = requireSession(request, ["administrador"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (Array.isArray(body.portadores) || Array.isArray(body.disponiveis)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A persistência de portadores e vínculos agora é feita exclusivamente pelo PostgreSQL.",
        },
        { status: 410 }
      );
    }

    if (body.newLog) {
      const time =
        body.newLog.time ||
        new Date().toLocaleTimeString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        });

      const result = await pool.query(
        `
        INSERT INTO logs (time, type, user_name, user_id, action, level)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id,
          time,
          type,
          user_name AS "user",
          action,
          level,
          criado_em AS "criadoEm"
        `,
        [
          String(time).slice(0, 20),
          String(body.newLog.type || "INFO").slice(0, 50),
          String(body.newLog.user || auth.session.name || "Sistema").slice(0, 120),
          auth.session.id,
          String(body.newLog.action || ""),
          String(body.newLog.level || "info").slice(0, 30),
        ]
      );

      return NextResponse.json({ success: true, log: result.rows[0] });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro no /api/db:", error);

    return NextResponse.json(
      { success: false, error: "Erro ao registrar operação administrativa." },
      { status: 500 }
    );
  }
}
