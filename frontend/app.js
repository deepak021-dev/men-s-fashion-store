const apiInput = document.getElementById("apiBase");
const saveBaseBtn = document.getElementById("saveBase");
const adminForm = document.getElementById("adminForm");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const profileBtn = document.getElementById("profileBtn");
const adminMsg = document.getElementById("adminMsg");
const registerMsg = document.getElementById("registerMsg");
const loginMsg = document.getElementById("loginMsg");
const profileOutput = document.getElementById("profileOutput");

let API_BASE = localStorage.getItem("apiBase") || "http://localhost:5000/api/users";
let token = null;

apiInput.value = API_BASE;

saveBaseBtn.addEventListener("click", () => {
  API_BASE = apiInput.value.trim() || API_BASE;
  localStorage.setItem("apiBase", API_BASE);
  flash(adminMsg, `Base set to ${API_BASE}`, "success");
});

function flash(el, msg, type = "info") {
  el.textContent = msg;
  el.className = `msg ${type === "error" ? "error" : type === "success" ? "success" : ""}`;
}

async function post(path, body, msgEl) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || "Request failed");
    flash(msgEl, "Success", "success");
    return data;
  } catch (err) {
    flash(msgEl, err.message, "error");
    throw err;
  }
}

adminForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(adminForm));
  await post("/admin/create", formData, adminMsg);
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(registerForm));
  await post("/register", formData, registerMsg);
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(loginForm));
  const data = await post("/login", formData, loginMsg);
  token = data.token;
  flash(loginMsg, "Logged in. Token stored in memory (lost on reload).", "success");
});

profileBtn.addEventListener("click", async () => {
  profileOutput.textContent = "Loading...";
  if (!token) {
    profileOutput.textContent = "Login first to get a token.";
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || "Request failed");
    profileOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    profileOutput.textContent = err.message;
  }
});
