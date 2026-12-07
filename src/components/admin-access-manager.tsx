"use client";

import { useCallback, useEffect, useState } from "react";

type Role = { id: string; name: string; permissions: { permissionId: string }[]; _count: { users: number } };
type User = { id: string; name: string; email: string; isActive: boolean; roles: { roleId: string }[] };
type AccessData = { users: User[]; roles: Role[]; permissions: { id: string; key: string; description: string | null }[]; currentUserId: string };
const emptyUser = { id: "", name: "", email: "", password: "", currentPassword: "", isActive: true, roleIds: [] as string[] };
const emptyRole = { id: "", name: "", permissionIds: [] as string[] };

export function AdminAccessManager({ locale }: { locale: string }) {
  const [data, setData] = useState<AccessData>();
  const [user, setUser] = useState(emptyUser);
  const [role, setRole] = useState(emptyRole);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/admin/access", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Data akses gagal dimuat.");
    setData(result);
  }, []);
  useEffect(() => { let active = true; void load().catch(error => { if (active) setNotice(error.message); }); return () => { active = false; }; }, [load]);

  async function save(kind: "self" | "user" | "role") {
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(kind === "self" ? { kind, email: user.email, currentPassword: user.currentPassword, password: user.password } : { kind, ...(kind === "user" ? user : role), id: (kind === "user" ? user.id : role.id) || undefined }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (kind === "self") {
        window.location.assign(`/${locale}/admin/login?credentials-updated=1`);
        return;
      }
      await load();
      if (kind === "user") setUser(emptyUser); else setRole(emptyRole);
      setNotice("Perubahan akses tersimpan.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Perubahan gagal disimpan."); }
    finally { setBusy(false); }
  }

  async function removeRole(id: string) {
    if (!window.confirm("Hapus peran ini? Peran yang masih digunakan akun tidak dapat dihapus.")) return;
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/access?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      await load(); setRole(emptyRole); setNotice("Peran dihapus.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Peran gagal dihapus."); }
    finally { setBusy(false); }
  }

  const isProtectedUser = (entry: User) => entry.roles.some(({ roleId }) => data?.roles.some(item => item.id === roleId && item.name === "SUPER_ADMIN"));
  const editingSelf = Boolean(user.id && data?.currentUserId === user.id);
  return <section className="admin-cms"><div className="admin-cms-heading"><div><p className="admin-kicker">TIM STUDIO</p><h2>Akun dan peran</h2><p>Atur anggota tim dan izin modul yang dapat mereka gunakan. Semua akun memerlukan izin dashboard:read untuk masuk.</p></div></div>
    {notice && <p className="admin-cms-message" role="status">{notice}</p>}
    {!data ? <p className="admin-empty-state">Memuat akses…</p> : <div className="admin-access-grid">
      <section><h3>{editingSelf ? "Perbarui akun Super Admin" : user.id ? "Edit akun" : "Tambah akun"}</h3><form className="admin-access-form" onSubmit={event => { event.preventDefault(); void save(editingSelf ? "self" : "user"); }}>
        {!editingSelf && <label>Nama<input value={user.name} maxLength={100} required onChange={event => setUser({ ...user, name: event.target.value })}/></label>}
        <label>{editingSelf ? "Email baru" : "Email"}<input type="email" value={user.email} maxLength={254} autoComplete="off" required onChange={event => setUser({ ...user, email: event.target.value })}/></label>
        {editingSelf && <label>Kata sandi saat ini<input type="password" value={user.currentPassword} autoComplete="current-password" required minLength={1} maxLength={128} onChange={event => setUser({ ...user, currentPassword: event.target.value })}/></label>}
        <label>{editingSelf ? "Kata sandi baru (opsional, minimal 12 karakter)" : user.id ? "Sandi baru (kosongkan untuk mempertahankan)" : "Sandi awal"}<input type="password" value={user.password} autoComplete="new-password" required={!user.id} minLength={editingSelf ? (user.password ? 12 : undefined) : 12} maxLength={128} onChange={event => setUser({ ...user, password: event.target.value })}/></label>
        {!editingSelf && <>
          <fieldset><legend>Peran akun</legend>{data.roles.filter(item => item.name !== "SUPER_ADMIN").map(item => <label className="admin-access-check" key={item.id}><input type="checkbox" checked={user.roleIds.includes(item.id)} onChange={event => setUser({ ...user, roleIds: event.target.checked ? [...user.roleIds, item.id] : user.roleIds.filter(id => id !== item.id) })}/>{item.name}</label>)}</fieldset>
          <label className="admin-access-check"><input type="checkbox" checked={user.isActive} onChange={event => setUser({ ...user, isActive: event.target.checked })}/>Akun aktif</label>
        </>}
        {editingSelf && <p className="admin-access-help">Sandi saat ini diperlukan untuk memastikan perubahan. Setelah disimpan, sesi admin akan berakhir dan Anda perlu masuk kembali.</p>}
        <div><button type="submit" className="admin-submit" disabled={busy}>{editingSelf ? "Simpan kredensial" : "Simpan akun"}</button> <button type="button" disabled={busy} onClick={() => setUser(emptyUser)}>Batal</button></div>
      </form><h3>Anggota tim</h3>{data.users.map(entry => { const isSelf = entry.id === data.currentUserId; return <div className="admin-access-row" key={entry.id}><div><strong>{entry.name}</strong><small>{entry.email} · {entry.isActive ? "Aktif" : "Nonaktif"}</small></div><button type="button" disabled={busy || (isProtectedUser(entry) && !isSelf)} onClick={() => setUser({ id: entry.id, name: entry.name, email: entry.email, password: "", currentPassword: "", isActive: entry.isActive, roleIds: entry.roles.map(item => item.roleId) })}>{isSelf ? "Edit akun saya" : isProtectedUser(entry) ? "Dilindungi" : "Edit"}</button></div>; })}</section>
      <section><h3>{role.id ? "Edit peran" : "Tambah peran"}</h3><form className="admin-access-form" onSubmit={event => { event.preventDefault(); void save("role"); }}>
        <label>Nama peran<input value={role.name} required maxLength={100} onChange={event => setRole({ ...role, name: event.target.value })}/></label>
        <fieldset><legend>Izin modul</legend>{data.permissions.map(item => <label className="admin-access-check" key={item.id}><input type="checkbox" checked={role.permissionIds.includes(item.id)} onChange={event => setRole({ ...role, permissionIds: event.target.checked ? [...role.permissionIds, item.id] : role.permissionIds.filter(id => id !== item.id) })}/><span>{item.key}<small>{item.description}</small></span></label>)}</fieldset>
        <div><button type="submit" className="admin-submit" disabled={busy}>Simpan peran</button> <button type="button" disabled={busy} onClick={() => setRole(emptyRole)}>Batal</button></div>
      </form><h3>Peran tersedia</h3>{data.roles.map(entry => <div className="admin-access-row" key={entry.id}><div><strong>{entry.name}</strong><small>{entry._count.users} akun</small></div><div><button type="button" disabled={busy || entry.name === "SUPER_ADMIN"} onClick={() => setRole({ id: entry.id, name: entry.name, permissionIds: entry.permissions.map(item => item.permissionId) })}>Edit</button> <button type="button" disabled={busy || entry.name === "SUPER_ADMIN" || entry._count.users > 0} onClick={() => void removeRole(entry.id)}>Hapus</button></div></div>)}</section>
    </div>}
  </section>;
}
