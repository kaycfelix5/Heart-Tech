"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "@/app/landing/landing.module.css";

function createFallbackLog(newLog) {
  return {
    id: Date.now(),
    time: new Date().toLocaleTimeString("pt-BR"),
    ...newLog,
  };
}

export default function AdminPanel({
  addToast,
  portadoresGlobais = [],
  refreshPortadores,
}) {
  const [adminTab, setAdminTab] = useState("overview");
  const [usersList, setUsersList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  const [newUserData, setNewUserData] = useState({
    name: "",
    email: "",
    role: "acompanhante",
    phone: "",
    password: "",
    birthDate: "",
  });

  const [showAddPortadorModal, setShowAddPortadorModal] = useState(false);
  const [newPortadorData, setNewPortadorData] = useState({
    userId: "",
    nome: "",
    idade: "",
    condicao: "",
    deviceId: "",
    local: "Casa",
    geofenceMax: 150,
  });

  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [broadcastType, setBroadcastType] = useState("info");
  const [logs, setLogs] = useState([]);

  const fetchServerData = useCallback(async () => {
    try {
      const res = await fetch("/api/db", { cache: "no-store" });
      if (!res.ok) return;

      const data = await res.json();
      if (Array.isArray(data.users)) {
        setUsersList(data.users);
      }
      if (Array.isArray(data.logs)) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error("Erro ao sincronizar com o banco de dados:", err);
      setUsersList([]);
      setLogs([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/db", { cache: "no-store" });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data.users)) setUsersList(data.users);
        if (Array.isArray(data.logs)) setLogs(data.logs);
      } catch (err) {
        console.error("Erro ao sincronizar com o banco de dados:", err);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const registrarLog = async (newLog) => {
    const fallbackLog = createFallbackLog(newLog);

    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newLog }),
      });
      const data = await res.json();
      if (res.ok && data.log) {
        setLogs((prev) => [data.log, ...prev]);
        return;
      }
    } catch (err) {
      console.warn("Aviso ao salvar log no servidor:", err);
    }

    setLogs((prev) => [fallbackLog, ...prev]);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    if (!newUserData.name.trim() || !newUserData.password.trim()) {
      addToast("⚠️", "Campos obrigatórios", "Preencha nome e senha.", "#f59e0b");
      return;
    }

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUserData),
      });

      const data = await res.json();

      if (!res.ok) {
        addToast(
          "❌",
          "Erro no cadastro",
          data.error || "Não foi possível criar o usuário.",
          "#ef4444"
        );
        return;
      }

      const createdUser = data.user;
      setUsersList((prev) => [...prev, createdUser]);

      if (createdUser.role === "portador" && refreshPortadores) {
        await refreshPortadores();
      }

      setNewUserData({
        name: "",
        email: "",
        role: "acompanhante",
        phone: "",
        password: "",
        birthDate: "",
      });

      setShowAddUserModal(false);

      addToast(
        "✅",
        "Usuário cadastrado!",
        `${createdUser.name} adicionado ao banco de dados.`,
        "#16a34a"
      );

      await registrarLog({
        type: "USER_CREATE",
        user: "Admin",
        action: `Usuário '${createdUser.name}' cadastrado (${createdUser.role})`,
        level: "success",
      });
    } catch (err) {
      console.error("Erro ao criar usuário:", err);
      addToast(
        "❌",
        "Servidor indisponível",
        "O usuário não foi criado. Verifique a conexão com o banco de dados.",
        "#ef4444"
      );
    }
  };

  const handleDeleteUser = async (userToDelete) => {
    if (userToDelete.role === "administrador") {
      addToast(
        "❌",
        "Ação não permitida",
        "Não é possível excluir o Administrador principal.",
        "#ef4444"
      );
      return;
    }

    if (!confirm(`Tem certeza que deseja remover o usuário "${userToDelete.name}"?`)) {
      return;
    }

    try {
      const res = await fetch("/api/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userToDelete.name,
          id: userToDelete.id,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        addToast(
          "❌",
          "Não foi possível excluir",
          data.error || "O usuário não foi removido.",
          "#ef4444"
        );
        return;
      }
    } catch (err) {
      console.error("Erro ao excluir na API:", err);
      addToast("❌", "Servidor indisponível", "O usuário não foi removido.", "#ef4444");
      return;
    }

    setUsersList((prev) => prev.filter((u) => u.id !== userToDelete.id));

    if (refreshPortadores) {
      await refreshPortadores();
    }

    addToast(
      "🗑️",
      "Usuário removido",
      `${userToDelete.name} foi removido do banco de dados.`,
      "#e11d48"
    );

    await registrarLog({
      type: "USER_DELETE",
      user: "Admin",
      action: `Usuário '${userToDelete.name}' excluído`,
      level: "warning",
    });
  };

  const handleCreatePortador = async (e) => {
    e.preventDefault();

    const selectedUser = usersList.find(
      (u) => String(u.id) === String(newPortadorData.userId)
    );

    if (!selectedUser || selectedUser.role !== "portador") {
      addToast(
        "⚠️",
        "Usuário portador necessário",
        "Primeiro crie um usuário com o perfil Portador e depois registre os detalhes dele.",
        "#f59e0b"
      );
      return;
    }

    try {
      const response = await fetch("/api/portadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser.id,
          idade: newPortadorData.idade,
          condicao: newPortadorData.condicao,
          deviceId: newPortadorData.deviceId.trim() || null,
          local: newPortadorData.local,
          geofenceMax: Number(newPortadorData.geofenceMax) || 150,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Não foi possível salvar o portador.");
      }

      if (refreshPortadores) {
        await refreshPortadores();
      }

      setNewPortadorData({
        userId: "",
        nome: "",
        idade: "",
        condicao: "",
        deviceId: "",
        local: "Casa",
        geofenceMax: 150,
      });

      setShowAddPortadorModal(false);

      addToast(
        "✨",
        "Portador registrado!",
        `${selectedUser.name} foi cadastrado sem criar vínculo automático com acompanhante.`,
        "#16a34a"
      );

      await registrarLog({
        type: "PORTADOR_ADD",
        user: "Admin",
        action: `Perfil do portador '${selectedUser.name}' configurado sem vínculo automático`,
        level: "success",
      });
    } catch (error) {
      console.error("Erro ao criar/configurar portador:", error);
      addToast("❌", "Erro no cadastro do portador", error.message, "#ef4444");
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;

    const msg = broadcastMsg.trim();
    addToast(
      "📢",
      "Comunicado Transmitido!",
      msg,
      broadcastType === "alert" ? "#d93848" : "#0e7490"
    );

    setBroadcastMsg("");

    await registrarLog({
      type: "BROADCAST",
      user: "Admin",
      action: `Alerta global emitido: "${msg}"`,
      level: "warning",
    });
  };

  const handleSyncAll = async () => {
    await fetchServerData();
    if (refreshPortadores) {
      await refreshPortadores();
    }
    addToast(
      "🔄",
      "Sincronização executada",
      "Dados atualizados a partir do PostgreSQL.",
      "#16a34a"
    );
  };

  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const countAcomp = usersList.filter((u) => u.role === "acompanhante").length;
  const countPortadores = usersList.filter((u) => u.role === "portador").length;
  const countAdmins = usersList.filter((u) => u.role === "administrador").length;

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        <div>
          <h2
            style={{
              fontSize: "1.75rem",
              fontWeight: 900,
              color: "#0f4c5c",
              marginBottom: 4,
            }}
          >
            🛡️ Painel de Controle Administrativo
          </h2>
          <p style={{ color: "#64748b", fontSize: "0.95rem" }}>
            Supervisão geral, governança de usuários, telemetria GPS e gestão de portadores.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={() => setShowAddUserModal(true)}
            className="btn-primary"
            style={{ padding: "10px 18px", fontSize: "0.88rem" }}
          >
            ➕ Novo Usuário
          </button>

          <button
            type="button"
            onClick={() => setShowAddPortadorModal(true)}
            className="btn-secondary"
            style={{ padding: "10px 18px", fontSize: "0.88rem" }}
          >
            🌟 Novo Portador
          </button>
        </div>
      </div>

      <div className={styles.adminStatsGrid}>
        <div className={styles.adminStatCard}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: "1.8rem" }}>👥</span>
            <span
              style={{
                background: "#e0f2fe",
                color: "#0369a1",
                padding: "4px 8px",
                borderRadius: 9999,
                fontSize: "0.75rem",
                fontWeight: 800,
              }}
            >
              Total
            </span>
          </div>
          <div className={styles.adminStatVal}>{usersList.length}</div>
          <div className={styles.adminStatLbl}>Usuários Cadastrados</div>
          <div style={{ marginTop: 8, fontSize: "0.78rem", color: "#64748b" }}>
            {countAcomp} Acompanhantes • {countPortadores} Portadores • {countAdmins} Admin
          </div>
        </div>

        <div className={styles.adminStatCard}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: "1.8rem" }}>🌟</span>
            <span
              style={{
                background: "#e8f8f1",
                color: "#169868",
                padding: "4px 8px",
                borderRadius: 9999,
                fontSize: "0.75rem",
                fontWeight: 800,
              }}
            >
              Ativos
            </span>
          </div>
          <div className={styles.adminStatVal} style={{ color: "#169868" }}>
            {portadoresGlobais.length}
          </div>
          <div className={styles.adminStatLbl}>Portadores em Acompanhamento</div>
          <div style={{ marginTop: 8, fontSize: "0.78rem", color: "#64748b" }}>
            100% com dados e rotinas mapeadas
          </div>
        </div>

        <div className={styles.adminStatCard}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: "1.8rem" }}>🛰️</span>
            <span
              style={{
                background: "#fef3c7",
                color: "#b45309",
                padding: "4px 8px",
                borderRadius: 9999,
                fontSize: "0.75rem",
                fontWeight: 800,
              }}
            >
              Operacional
            </span>
          </div>
          <div className={styles.adminStatVal} style={{ color: "#d97724" }}>
            99.9%
          </div>
          <div className={styles.adminStatLbl}>Uptime Telemetria & GPS</div>
          <div style={{ marginTop: 8, fontSize: "0.78rem", color: "#64748b" }}>
            Serviço de geolocalização e alertas online
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 10,
          borderBottom: "2px solid #e2e8f0",
          paddingBottom: 12,
          marginBottom: 24,
          overflowX: "auto",
        }}
      >
        {[
          { id: "overview", label: "📊 Visão Geral", count: null },
          { id: "users", label: "👥 Gestão de Usuários", count: usersList.length },
          {
            id: "portadores",
            label: "🌟 Assistidos / Portadores",
            count: portadoresGlobais.length,
          },
          { id: "logs", label: "📋 Logs de Auditoria", count: logs.length },
          { id: "broadcast", label: "📢 Transmissão de Alertas", count: null },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setAdminTab(t.id)}
            style={{
              padding: "8px 16px",
              borderRadius: 9999,
              border: "none",
              background: adminTab === t.id ? "#0e7490" : "#eef4f6",
              color: adminTab === t.id ? "#ffffff" : "#475569",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
            }}
          >
            <span>{t.label}</span>
            {t.count !== null && (
              <span
                style={{
                  background: adminTab === t.id ? "rgba(255,255,255,0.25)" : "#cbd5e1",
                  padding: "2px 7px",
                  borderRadius: 9999,
                  fontSize: "0.72rem",
                }}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {adminTab === "overview" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 20,
          }}
        >
          <div
            style={{
              background: "white",
              padding: 24,
              borderRadius: 16,
              border: "1px solid #e2e8f0",
            }}
          >
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: 800,
                color: "#0f4c5c",
                marginBottom: 14,
              }}
            >
              📡 Status da Infraestrutura
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "Banco de Dados PostgreSQL",
                "Serviço de Geofencing & Cercas Virtuais",
                "Protocolo de Telemetria Pulseira (/api/location)",
                "Linha Direta de Emergência (190 / 192 / 193)",
              ].map((item, index) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 14px",
                    background: "#f8fafc",
                    borderRadius: 8,
                  }}
                >
                  <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>{item}</span>
                  <span style={{ color: "#16a34a", fontWeight: 700, fontSize: "0.82rem" }}>
                    ● {index === 3 ? "Pronto" : "Ativo"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              background: "white",
              padding: 24,
              borderRadius: 16,
              border: "1px solid #e2e8f0",
            }}
          >
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: 800,
                color: "#0f4c5c",
                marginBottom: 14,
              }}
            >
              ⚡ Ações Rápidas de Manutenção
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                onClick={handleSyncAll}
                className="btn-secondary"
                style={{ justifyContent: "flex-start", padding: "12px 16px" }}
              >
                🔄 Sincronizar Dados com PostgreSQL
              </button>

              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem("nc_users");
                  localStorage.removeItem("nc_portadores");
                  localStorage.removeItem("nc_disponiveis");
                  handleSyncAll();
                }}
                className="btn-secondary"
                style={{
                  justifyContent: "flex-start",
                  padding: "12px 16px",
                  color: "#dc2626",
                  borderColor: "#fecdd3",
                }}
              >
                🧹 Limpar Cache Local do Navegador
              </button>
            </div>
          </div>
        </div>
      )}

      {adminTab === "users" && (
        <div>
          <div
            style={{
              display: "flex",
              gap: 12,
              marginBottom: 18,
              flexWrap: "wrap",
              justifyContent: "space-between",
            }}
          >
            <input
              type="text"
              placeholder="🔍 Buscar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: "1 1 260px",
                padding: "10px 14px",
                borderRadius: 10,
                border: "1.5px solid #cbd5e1",
                fontSize: "0.9rem",
              }}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                padding: "10px 16px",
                borderRadius: 10,
                border: "1.5px solid #cbd5e1",
                fontSize: "0.9rem",
                fontWeight: 600,
                background: "white",
              }}
            >
              <option value="all">Todos os Papéis ({usersList.length})</option>
              <option value="acompanhante">Acompanhantes ({countAcomp})</option>
              <option value="portador">Portadores ({countPortadores})</option>
              <option value="administrador">Administradores ({countAdmins})</option>
            </select>
          </div>

          <div className={styles.tableContainer}>
            <table className={styles.userTable}>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Papel</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th style={{ textAlign: "right" }}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        {u.birthDate && (
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            Nasc: {String(u.birthDate).slice(0, 10)}
                          </div>
                        )}
                      </td>

                      <td>
                        <span
                          className={
                            u.role === "administrador"
                              ? styles.badgeAdmin
                              : u.role === "acompanhante"
                                ? styles.badgeAcompanhante
                                : styles.badgePortador
                          }
                          style={{ textTransform: "capitalize", fontSize: "0.78rem" }}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td>{u.email || "—"}</td>
                      <td>{u.phone || "—"}</td>

                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#ef4444",
                            cursor: "pointer",
                            fontSize: "1.1rem",
                            padding: "4px 8px",
                          }}
                          title="Remover Usuário"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      style={{ textAlign: "center", padding: 30, color: "#64748b" }}
                    >
                      Nenhum usuário encontrado com os filtros aplicados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === "portadores" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 18,
          }}
        >
          {portadoresGlobais.length > 0 ? (
            portadoresGlobais.map((p) => (
              <div
                key={p.id}
                style={{
                  background: "white",
                  padding: 20,
                  borderRadius: 16,
                  border: "1px solid #e2e8f0",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: "1.8rem" }}>{p.humorEmoji || "🙂"}</span>
                    <div>
                      <strong style={{ fontSize: "1.05rem", color: "#0f4c5c" }}>
                        {p.nome}
                      </strong>
                      <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                        {p.idade || "Idade não informada"} •{" "}
                        {p.condicao || "Sem condição informada"}
                      </div>
                    </div>
                  </div>

                  <span
                    style={{
                      background: "#dcfce7",
                      color: "#166534",
                      padding: "3px 8px",
                      borderRadius: 9999,
                      fontSize: "0.72rem",
                      fontWeight: 700,
                    }}
                  >
                    🔋 {p.bateria ?? 100}%
                  </span>
                </div>

                <div
                  style={{
                    fontSize: "0.82rem",
                    color: "#475569",
                    background: "#f8fafc",
                    padding: "10px 12px",
                    borderRadius: 8,
                  }}
                >
                  <div>
                    📍 <strong>Local Atual:</strong> {p.local || "Não informado"}
                  </div>
                  <div>
                    🛡️ <strong>Cerca Geofence:</strong> até {p.geofenceMax || 150}m
                  </div>
                  <div>
                    ⌚ <strong>Pulseira:</strong> {p.deviceId || "Não vinculada"}
                  </div>
                  <div>
                    📋 <strong>Rotinas Ativas:</strong> {p.rotinas?.length || 0} cadastradas
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div
              style={{
                background: "white",
                padding: 36,
                borderRadius: 16,
                border: "1.5px dashed #cbd5e1",
                textAlign: "center",
                gridColumn: "1 / -1",
                color: "#64748b",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: 8 }}>🌟</div>
              <p style={{ fontWeight: 600 }}>Nenhum portador registrado no momento.</p>
              <p style={{ fontSize: "0.82rem", marginTop: 4 }}>
                Clique em &quot;🌟 Novo Portador&quot; acima para cadastrar um assistido no sistema.
              </p>
            </div>
          )}
        </div>
      )}

      {adminTab === "logs" && (
        <div
          style={{
            background: "white",
            padding: 24,
            borderRadius: 16,
            border: "1px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              fontSize: "1.15rem",
              fontWeight: 800,
              color: "#0f4c5c",
              marginBottom: 16,
            }}
          >
            📋 Registros de Auditoria e Telemetria em Tempo Real
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {logs.length > 0 ? (
              logs.map((l) => (
                <div
                  key={l.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "10px 14px",
                    background: "#f8fafc",
                    borderRadius: 8,
                    borderLeft: `4px solid ${l.level === "success"
                        ? "#16a34a"
                        : l.level === "warning"
                          ? "#f59e0b"
                          : "#0e7490"
                      }`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: "0.78rem",
                      color: "#64748b",
                      minWidth: 65,
                    }}
                  >
                    {l.time}
                  </span>

                  <span
                    style={{
                      background: "#e2e8f0",
                      padding: "2px 6px",
                      borderRadius: 4,
                      fontSize: "0.72rem",
                      fontWeight: 800,
                    }}
                  >
                    {l.type}
                  </span>

                  <span style={{ fontSize: "0.85rem", color: "#1e293b", flex: 1 }}>
                    {l.action}
                  </span>

                  <span style={{ fontSize: "0.75rem", color: "#64748b" }}>{l.user}</span>
                </div>
              ))
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "30px 10px",
                  color: "#64748b",
                  fontSize: "0.9rem",
                }}
              >
                Nenhum evento registrado ainda nesta sessão.
              </div>
            )}
          </div>
        </div>
      )}

      {adminTab === "broadcast" && (
        <div
          style={{
            background: "white",
            padding: 28,
            borderRadius: 16,
            border: "1px solid #e2e8f0",
            maxWidth: 640,
          }}
        >
          <h3
            style={{
              fontSize: "1.2rem",
              fontWeight: 800,
              color: "#0f4c5c",
              marginBottom: 6,
            }}
          >
            📢 Transmissão de Comunicado Global
          </h3>

          <p style={{ color: "#64748b", fontSize: "0.88rem", marginBottom: 20 }}>
            Envie uma notificação instantânea para a tela de todos os acompanhantes e
            portadores ativos na plataforma.
          </p>

          <form
            onSubmit={handleSendBroadcast}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  color: "#334155",
                  marginBottom: 6,
                }}
              >
                Tipo de Alerta
              </label>

              <select
                value={broadcastType}
                onChange={(e) => setBroadcastType(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1.5px solid #cbd5e1",
                  fontSize: "0.9rem",
                }}
              >
                <option value="info">ℹ️ Informativo / Comunicado Padrão</option>
                <option value="alert">⚠️ Alerta Geral / Manutenção</option>
              </select>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  color: "#334155",
                  marginBottom: 6,
                }}
              >
                Mensagem
              </label>

              <textarea
                rows={4}
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                placeholder="Digite a mensagem a ser transmitida..."
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: 10,
                  border: "1.5px solid #cbd5e1",
                  fontSize: "0.9rem",
                  resize: "vertical",
                }}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ padding: "12px", fontSize: "0.95rem" }}
            >
              🚀 Transmitir para Todos os Usuários
            </button>
          </form>
        </div>
      )}

      {showAddUserModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowAddUserModal(false)}
        >
          <div
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 480 }}
          >
            <div className={styles.modalHeader}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f4c5c" }}>
                ➕ Cadastrar Novo Usuário
              </h3>

              <button
                type="button"
                className={styles.closeModalBtn}
                onClick={() => setShowAddUserModal(false)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCreateUser}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                marginTop: 14,
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Nome Completo *
                </label>

                <input
                  type="text"
                  required
                  value={newUserData.name}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, name: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Papel no Sistema
                </label>

                <select
                  value={newUserData.role}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, role: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                  }}
                >
                  <option value="acompanhante">Acompanhante / Cuidador</option>
                  <option value="portador">Portador / Assistido</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    E-mail
                  </label>

                  <input
                    type="email"
                    value={newUserData.email}
                    onChange={(e) =>
                      setNewUserData({ ...newUserData, email: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Telefone
                  </label>

                  <input
                    type="text"
                    value={newUserData.phone}
                    onChange={(e) =>
                      setNewUserData({ ...newUserData, phone: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Senha de Acesso *
                </label>

                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUserData.password}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, password: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  marginTop: 10,
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Salvar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddPortadorModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowAddPortadorModal(false)}
        >
          <div
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 480 }}
          >
            <div className={styles.modalHeader}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f4c5c" }}>
                🌟 Registrar Portador no Sistema
              </h3>

              <button
                type="button"
                className={styles.closeModalBtn}
                onClick={() => setShowAddPortadorModal(false)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleCreatePortador}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                marginTop: 14,
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Usuário Portador *
                </label>

                <select
                  required
                  value={newPortadorData.userId}
                  onChange={(e) => {
                    const userId = e.target.value;
                    const user = usersList.find(
                      (u) => String(u.id) === String(userId)
                    );
                    setNewPortadorData({
                      ...newPortadorData,
                      userId,
                      nome: user?.name || "",
                    });
                  }}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                    background: "white",
                  }}
                >
                  <option value="">Selecione um usuário portador</option>
                  {usersList
                    .filter((u) => u.role === "portador")
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} — {u.email || "sem e-mail"}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Nome do Assistido *
                </label>

                <input
                  type="text"
                  required
                  value={newPortadorData.nome}
                  readOnly
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Idade
                  </label>

                  <input
                    type="text"
                    placeholder="Ex: 8 anos"
                    value={newPortadorData.idade}
                    onChange={(e) =>
                      setNewPortadorData({
                        ...newPortadorData,
                        idade: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "#334155",
                      marginBottom: 4,
                    }}
                  >
                    Cerca Geofence (m)
                  </label>

                  <input
                    type="number"
                    min={30}
                    max={500}
                    value={newPortadorData.geofenceMax}
                    onChange={(e) =>
                      setNewPortadorData({
                        ...newPortadorData,
                        geofenceMax: e.target.value,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: 8,
                      border: "1.5px solid #cbd5e1",
                      fontSize: "0.9rem",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  Condição / Necessidade Específica
                </label>

                <input
                  type="text"
                  placeholder="Ex: Mobilidade Reduzida • Deficiência Visual • TEA • Apoio Cognitivo"
                  value={newPortadorData.condicao}
                  onChange={(e) =>
                    setNewPortadorData({
                      ...newPortadorData,
                      condicao: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: 4,
                  }}
                >
                  ID da Pulseira
                </label>

                <input
                  type="text"
                  maxLength={64}
                  placeholder="Ex: HT001"
                  value={newPortadorData.deviceId}
                  onChange={(e) =>
                    setNewPortadorData({
                      ...newPortadorData,
                      deviceId: e.target.value.toUpperCase(),
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 8,
                    border: "1.5px solid #cbd5e1",
                    fontSize: "0.9rem",
                    fontFamily: "monospace",
                  }}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  marginTop: 10,
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowAddPortadorModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Registrar Portador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
