// Session helpers: one place that touches localStorage for auth.
export const getToken = () => localStorage.getItem("token");

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

export const setSession = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const patchUser = (patch) => {
  const u = getUser();
  if (u) localStorage.setItem("user", JSON.stringify({ ...u, ...patch }));
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const homeFor = (user) =>
  !user ? "/" : !user.profileComplete ? "/profile-setup" : user.role === "contractor" ? "/contractor-dashboard" : "/jobs";
