"use client";
import { useActionState, useState } from "react";
import { signIn } from "../actions";

export default function SignInForm() {
  const [username, setUsername] = useState("");
  const [state, action, pending] = useActionState(signIn, { message: "" });
  return <form action={action}>
    <label>Admin ID<input name="username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required maxLength={100} /></label>
    <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={256}/></label>
    {state.message && <p className="error" role="alert">{state.message}</p>}
    <button type="submit" className="button primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
  </form>;
}



