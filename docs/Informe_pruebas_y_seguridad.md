# Informe de pruebas y seguridad de la plataforma

Comunidad del Intercambio   |   Corte 26 de noviembre de 2026

Este informe reúne los resultados observados en el proyecto, las correcciones realizadas y los pendientes para validar la plataforma antes de dar por cumplidos los criterios de aceptación.

### Resultado principal

En la ejecución local se aprobaron 325 de 325 pruebas automatizadas de la API y 82 de 83 pruebas automatizadas del frontend. La prueba fallida de interfaz requiere revisión. Estas cifras no equivalen a una auditoría de seguridad ni demuestran por sí solas que el 90 % de los casos funcionales definidos por la organización haya sido aprobado.

| Área | Resultado observado | Interpretación |
| --- | --- | --- |
| API | 325 de 325 pruebas automatizadas aprobadas | Ejecución local de la batería de Vitest. |
| Frontend | 82 de 83 pruebas automatizadas aprobadas | Una falla en el flujo de edición de módulos. |
| Seguridad | Controles implementados y pruebas automatizadas | Sin evidencia de un escaneo completo ni auditoría externa. |
| Usabilidad | Pendiente de documentar | No hay evidencia de una prueba con cinco usuarios ni de su satisfacción. |

Alcance: resultados de pruebas locales y revisión del código y la documentación del proyecto. El comportamiento del despliegue público y la entrega real de correos requieren comprobación independiente.

## Pruebas realizadas y resultados

### Ejecución automatizada

| Prueba | Procedimiento | Resultado |
| --- | --- | --- |
| API | Ejecutar npm.cmd test en apps/api. | 35 archivos de prueba y 325 pruebas aprobadas. |
| Frontend | Ejecutar npm.cmd test en traction-frontend. | 83 pruebas: 82 aprobadas y 1 fallida. |
| Recuperación | Ejecutar password-recovery.spec.ts en la API. | 7 pruebas aprobadas, incluida la construcción del enlace público y rechazo de localhost en producción. |
| Mensajería | Ejecutar roleDemo.test.mjs en el frontend. | Pruebas de contactos asignados, privacidad y acceso directo al mentor aprobadas en la ejecución previa. |

### Falla observada en frontend

La prueba deliveryFlow.test.mjs falla al intentar leer un campo numérico de posición que ya no está presente en el formulario de creación de módulos. El cambio de interfaz eliminó ese campo y el código asigna la posición automáticamente. Se debe actualizar la prueba y volver a ejecutar el flujo completo para verificar la creación, el orden y la persistencia. El fallo impide considerar validada esa prueba de extremo a extremo.

### Cómo repetir las pruebas

- Frontend: en la carpeta traction-frontend ejecutar npm.cmd test y conservar la salida completa.

- API: en la carpeta traction/apps/api ejecutar npm.cmd test y conservar la salida completa.

- Registrar fecha, versión del código, entorno, responsable, resultado y evidencia. No publicar contraseñas, tokens ni datos personales en capturas o registros.

## Errores y correcciones documentadas

| Situación | Corrección o acción | Estado |
| --- | --- | --- |
| Enlace de recuperación apuntaba a localhost. | Se configuró el origen público en la configuración local y se añadió validación para evitar enlaces localhost en producción. | Código probado localmente; falta confirmar configuración y correo real en producción. |
| Render no iniciaba por Invalid URL en CORS_ORIGINS. | Se identificó que el valor incluía el prefijo CORS_ORIGINS=. En Render debe introducirse solo la lista de orígenes HTTPS. | Corrección indicada; no se dispone de confirmación del nuevo despliegue. |
| No aparecían fotografías en el chat del mentor. | La API se ajustó para incluir la foto de los contactos autorizados. | Compilación y pruebas del servicio aprobadas; despliegue y visualización reales pendientes de confirmar. |
| El estudiante debía seleccionar su único mentor. | Se abre automáticamente la conversación si existe un único contacto. | Prueba automatizada aprobada; se conserva el selector si hay varios contactos. |
| Prueba de módulos busca un campo eliminado. | Actualizar el caso para comprobar el orden automático y volver a ejecutarlo. | Pendiente. |

Las modificaciones visuales del foro, biblioteca y chat se realizaron durante el desarrollo. No se dispone de un registro completo de incidencias históricas con fechas, responsables y evidencias para certificar cada cambio como prueba funcional aprobada.

## Evaluación de seguridad

La plataforma cuenta con controles de seguridad implementados en el código. La evidencia disponible permite describirlos, pero no permite asignar un porcentaje confiable de seguridad ni afirmar que la plataforma esté libre de vulnerabilidades.

### Controles implementados

- Autenticación y control de roles en el servidor; las operaciones académicas consideran asignación, matrícula y permisos de contenido.

- Chat privado limitado a la pareja estudiante y mentor asignados; controles y pruebas automatizadas para rechazar accesos indebidos.

- Recuperación con token validado y desafío vinculado a la cuenta, de un solo uso; límites de solicitudes en endpoints de autenticación.

- Bloqueo temporal ante intentos fallidos en el acceso de la plataforma, orígenes CORS explícitos y cabeceras de seguridad en la API.

- Registro de eventos de seguridad sin guardar contraseñas ni cuerpos de las solicitudes, según la implementación documentada.

### Límites y riesgos pendientes

- No se encontró evidencia de escaneo de vulnerabilidades reciente, repetido y sin hallazgos críticos, ni de una prueba de penetración independiente.

- No se ha confirmado en este informe que Render, CORS, Supabase, HTTPS y el correo de recuperación estén configurados y funcionando en producción.

- La documentación del proyecto no declara MFA, antivirus de archivos, rotación automática de secretos ni cierre de todas las sesiones del proveedor al cambiar la contraseña.

- El bloqueo descrito aplica al login de la plataforma; la protección del acceso directo al proveedor depende de sus propias configuraciones.

### Conclusión

La seguridad debe considerarse pendiente de validación integral. Antes de ponerla en operación definitiva, ejecutar un escaneo y corregir hallazgos críticos, repetir las pruebas de permisos, verificar las configuraciones reales y documentar una evaluación independiente.

## Criterios de aceptación y próximos pasos

| Criterio | Estado actual | Evidencia requerida |
| --- | --- | --- |
| Al menos 90 % de casos funcionales aprobados | No demostrado. | Matriz de casos con total, aprobados, fallidos, bloqueados y evidencia. Calcular aprobados ÷ ejecutados × 100. |
| Matriz de permisos repetida | Pendiente de registrar la ejecución. | Probar estudiante, mentor, administrador y soporte con accesos permitidos y denegados, en entorno autorizado. |
| Escaneo sin hallazgos críticos | No demostrado. | Informe del escáner, fecha, alcance, hallazgos, correcciones y nueva ejecución. |
| Usabilidad con al menos cinco usuarios | No demostrado. | Cinco participantes de la organización, tareas, resultados y medición de satisfacción. |
| Recuperación por correo | Pendiente de prueba real. | Render activo, CORS correcto, redirect permitido en Supabase y recepción y uso del enlace desde otro dispositivo. |

### Plan de verificación

- 1. Revisar la prueba fallida de módulos y volver a ejecutar ambas baterías.

- 2. Probar las rutas principales con cuentas de cada rol y conservar evidencias de los intentos permitidos y rechazados.

- 3. Realizar el escaneo autorizado, priorizar y corregir hallazgos, y repetirlo hasta cumplir el criterio.

- 4. Pedir a cinco usuarios que completen tareas reales y registrar si las terminan, el tiempo, las dificultades y su satisfacción en una escala acordada.

- 5. Verificar la recuperación de contraseña en producción y registrar si el correo llega, el enlace abre la plataforma y la nueva contraseña funciona.

### Fuentes del proyecto

Resultados locales de npm.cmd test del frontend y de la API; pruebas password-recovery.spec.ts y roleDemo.test.mjs; docs/CIBERSEGURIDAD-Y-PERMISOS.md; código de autenticación, comunicación y configuración HTTP; historial de incidencias compartido durante el trabajo.
