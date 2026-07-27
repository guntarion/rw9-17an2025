## 2026-07-27 19:37:57

fix: upgrade Next.js to patch CVE-2025-55182 (React2Shell RCE)

- Update next from 15.2.3 to 15.2.9 (patched, safe within 15.2.x minor)
- react/react-dom (18.3.1) unaffected — CVE only impacts React 19's
  react-server-dom-* packages
- Add npm run clean script (rm .next cache then dev)
- Verified: typecheck and production build both pass clean

---

