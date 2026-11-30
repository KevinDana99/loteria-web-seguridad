# Sorteo digital SUPCAPRA — v1.0.0

Primera versión estable de la aplicación de sorteo, con registro de compradores, consulta de números vendidos, administración protegida y soporte PWA.

1. Crear proyecto Supabase y ejecutar schema.sql una sola vez en SQL Editor.
2. Crear usuario administrador en Authentication > Users. Insertar su UUID: `insert into public.admins values ('UUID');`.
3. Configurar Site URL y redirects de Auth para localhost:3000 y producción.
4. Copiar .env.example a .env.local y completar URL y clave anon (nunca service_role).
5. npm install && npm run dev.
Los contactos y el historial quedan en tablas privadas, consultables desde el dashboard de Supabase. El acceso administrador usa magic link. El tablero consulta cada 3 segundos. El sorteo usa aleatoriedad criptográfica en PostgreSQL y bloqueo transaccional. No incluye cobros, CAPTCHA, verificación de contacto ni panel de historial; agregar medidas antiabuso y consentimiento antes de publicar. No se ejecutaron pruebas de integración.
