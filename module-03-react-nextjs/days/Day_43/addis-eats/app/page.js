export const metadata = { title: 'Sign In | Addis Eats' };

export default function SignInPage() {
  return (
    <section style={{ maxWidth: 400, margin: '32px auto' }}>
      <h1 style={{ color: '#c2410c', marginTop: 0 }}>Sign In</h1>

      <form
        action="/api/auth/signin"
        method="POST"
        style={{ display: 'grid', gap: 16 }}
      >
        <label style={{ display: 'grid', gap: 6, fontWeight: 500 }}>
          Email address
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            style={inputStyle}
          />
        </label>

        <label style={{ display: 'grid', gap: 6, fontWeight: 500 }}>
          User role
          <select name="role" defaultValue="customer" style={inputStyle}>
            <option value="customer">Customer</option>
            <option value="staff">Staff</option>
          </select>
        </label>

        <button
          type="submit"
          style={{
            backgroundColor: '#ea580c',
            color: '#fff',
            border: 'none',
            padding: '12px 16px',
            borderRadius: 8,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Sign In
        </button>
      </form>
    </section>
  );
}

const inputStyle = {
  padding: '10px 12px',
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  fontSize: '1rem',
  background: '#fff',
};