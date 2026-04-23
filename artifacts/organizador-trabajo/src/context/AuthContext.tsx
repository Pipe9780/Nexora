import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export type Rol = "owner" | "user";

export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  empresaId?: string;
}

interface StoredUser extends AuthUser {
  passwordHash: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  listUsers: () => StoredUser[];
  createUser: (data: { nombre: string; email: string; password: string; rol: Rol; empresaId?: string }) => { ok: boolean; error?: string };
  deleteUser: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "nexora_users";
const SESSION_KEY = "nexora_session";

async function hashPassword(password: string): Promise<string> {
  const salt = "nexora_salt_v1";
  const data = new TextEncoder().encode(salt + password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function loadUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

async function seedOwnerIfNeeded() {
  const users = loadUsers();
  if (users.length === 0) {
    const hash = await hashPassword("Nexora2024");
    const owner: StoredUser = {
      id: crypto.randomUUID(),
      nombre: "Administrador",
      email: "pipe9780@outlook.com",
      rol: "owner",
      passwordHash: hash,
    };
    saveUsers([owner]);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    seedOwnerIfNeeded().then(() => {
      try {
        const session = localStorage.getItem(SESSION_KEY);
        if (session) {
          const parsed = JSON.parse(session) as AuthUser;
          const users = loadUsers();
          const found = users.find(u => u.id === parsed.id);
          if (found) {
            const { passwordHash: _h, ...authUser } = found;
            setUser(authUser);
          }
        }
      } catch { /* ignore */ }
      setIsLoading(false);
    });
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const users = loadUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { ok: false, error: "Correo no registrado" };
    const hash = await hashPassword(password);
    if (hash !== found.passwordHash) return { ok: false, error: "Contraseña incorrecta" };
    const { passwordHash: _h, ...authUser } = found;
    setUser(authUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(authUser));
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  const listUsers = useCallback((): StoredUser[] => {
    return loadUsers();
  }, []);

  const createUser = useCallback((data: { nombre: string; email: string; password: string; rol: Rol; empresaId?: string }): { ok: boolean; error?: string } => {
    const users = loadUsers();
    if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { ok: false, error: "Ya existe un usuario con ese correo" };
    }
    hashPassword(data.password).then(hash => {
      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        nombre: data.nombre,
        email: data.email,
        rol: data.rol,
        empresaId: data.empresaId,
        passwordHash: hash,
      };
      saveUsers([...users, newUser]);
    });
    return { ok: true };
  }, []);

  const deleteUser = useCallback((id: string) => {
    const users = loadUsers().filter(u => u.id !== id);
    saveUsers(users);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, listUsers, createUser, deleteUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
