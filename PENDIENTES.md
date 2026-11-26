# Pendientes

## Ahora


## Ajustes (hito 4)
- [ ] Mostrar los mensajes del servidor en productos, en vez de errores genéricos
- [ ] Limpiar los textos de error que dicen "productos" donde ya no corresponde

## Antes de publicar (hito 6)

### Seguridad
- [ ] Límite de intentos en login y registro (`express-rate-limit`)
- [ ] CORS restringido al origen del frontend
- [ ] HTTPS
- [ ] `helmet`
- [ ] Usuario de base de datos con permisos limitados
- [ ] Cookies `httpOnly` o sesiones revocables, en vez de `localStorage`
- [ ] Copias de seguridad de la base de datos
- [ ] Confirmar que una caída de la base de datos devuelve un `500` limpio y no tumba el servidor

### Cuentas
- [ ] Cambiar mi contraseña (con sesión iniciada)
- [ ] Olvidé mi contraseña: enlace por correo
- [ ] El dueño restablece la contraseña de un empleado

### Despliegue
- [ ] Puerto desde `process.env.PORT || 3000`
- [ ] Variables de entorno en el servicio de hosting