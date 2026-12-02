const METHODS = new Set(["getCurrentUser","getData","getKajianById","getDashboard","createKajian","updateKajian","deleteKajian"]);
const respond = (data, status, headers) => new Response(JSON.stringify(data), {status, headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "";
    const cors = {"Access-Control-Allow-Origin":allowed,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"86400","Vary":"Origin"};
    if (!allowed || origin !== allowed) return new Response("Origin tidak diizinkan.", {status:403});
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
    if (request.method !== "POST") return new Response("Method tidak diizinkan.",{status:405,headers:cors});
    if (!env.APPS_SCRIPT_URL || !env.APPS_SCRIPT_URL.startsWith("https://script.google.com/macros/s/") || !env.APPS_SCRIPT_URL.endsWith("/exec")) return respond({success:false,error:"APPS_SCRIPT_URL belum dikonfigurasi."},500,cors);
    try {
      const body = await request.json();
      if (!body || !METHODS.has(body.method) || !Array.isArray(body.args) || body.args.length > 4) return respond({success:false,error:"Permintaan API tidak valid."},400,cors);
      const upstream = await fetch(env.APPS_SCRIPT_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),redirect:"manual"});
      let result = upstream;
      if ([301,302,303,307,308].includes(upstream.status)) {
        const location = upstream.headers.get("Location");
        if (!location) throw new Error("Redirect Apps Script tidak memiliki Location.");
        const redirectUrl = new URL(location);
        if (redirectUrl.protocol !== "https:" || redirectUrl.hostname !== "script.googleusercontent.com") {
          throw new Error("Host redirect Apps Script tidak diizinkan.");
        }
        result = await fetch(redirectUrl.toString(),{method:"GET",redirect:"follow"});
      }
      const raw = await result.text();
      let parsed;
      try { parsed = JSON.parse(raw); } catch { throw new Error("Respons Apps Script bukan JSON; periksa deployment Web App."); }
      return respond(parsed,200,cors);
    } catch (error) {
      return respond({success:false,error:error?.message || String(error)},502,cors);
    }
  }
};
