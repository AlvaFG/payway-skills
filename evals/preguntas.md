# Examen: integración con las APIs de Payway (Argentina)

Respondé cada pregunta con precisión (métodos, paths, headers, nombres exactos de campos, tipos y estados). Si la documentación no lo dice, decilo. Si se contradice, reportá las dos versiones.

## Cobro online

1. Voy a apuntar mi backend a Payway. ¿Qué URL base uso para probar y cuál para producción?
2. Mi comercio no tiene certificación PCI. ¿Qué llamadas hago, desde dónde, con qué clave cada una y en qué header va la clave?
3. El cliente completó el formulario de tarjeta, se fue a buscar un café y apretó "Pagar" 25 minutos después. ¿Qué pasa con lo que ya había generado y qué tengo que hacer?
4. Tengo que cobrar $1.234,50 en 3 cuotas con Visa crédito con un token ya generado. ¿Qué campos obligatorios mando en el cobro, de qué tipo y con qué valores?
5. Mandé el cobro y se cortó la conexión sin recibir respuesta. No sé si le cobré. ¿Qué hago exactamente?
6. Por un doble clic mi backend envió dos veces el cobro de la misma orden con el mismo identificador mío. ¿Qué me contesta Payway la segunda vez?
7. La tarjeta no tenía fondos. ¿Qué código HTTP recibo, dónde viene el motivo y puedo reintentar solo?
8. ¿Qué valores puede tomar el estado de un pago online que mi código tiene que contemplar?
9. Quiero que Payway le avise a mi servidor cuando un pago cambia de estado (por ejemplo, al acreditarse). ¿Cómo registro la URL de notificación y cómo valido la firma?
10. El cliente devolvió uno de los productos: tengo que reintegrarle solo $500 de una compra mayor. ¿Qué request hago y qué me responde?
11. Se canceló una venta completa hecha hace una hora. ¿Qué llamo y con qué cuerpo? ¿Cambia algo si la venta es de la semana pasada?
12. Hice una devolución por error. ¿Puedo deshacerla? ¿Cómo?
13. Soy un hotel: quiero retener $1.000 en la tarjeta al check-in y cobrar al check-out. ¿Cómo es cada paso y cómo sé que la retención quedó hecha?
14. Un cliente que ya me compró quiere pagar de nuevo sin volver a tipear la tarjeta (no soy PCI). ¿Qué tuve que mandar la primera vez y qué hago ahora?
15. En mi marketplace quiero que un cobro de $2.200 se reparta $1.200 para un vendedor y $1.000 para otro. ¿Qué mando? ¿Y si después tengo que devolver parte de lo de uno solo?
16. ¿Tengo que disparar yo el cierre de lote de mis ventas online para que se acrediten?

## Cobro presencial (terminal integrada)

17. ¿Cómo obtengo y renuevo la credencial para llamar a las APIs de la terminal?
18. Armo el request para mandar un cobro de $87.000 a la terminal 12345678 en homologación, una cuota, con tarjeta. ¿Método, URL y cuerpo?
19. El POST del cobro dio timeout y me quedé sin el identificador del pago. ¿Cómo averiguo si se creó sin arriesgarme a cobrar dos veces?
20. Ya mandé el cobro. ¿Cada cuánto consulto, con qué request, y cuándo dejo de consultar?
21. El cliente se arrepintió antes de apoyar la tarjeta. ¿Qué llamo, qué estados voy a ver y qué pasa si justo ya se había aprobado?
22. Mando un cobro nuevo y recibo HTTP 409, o queda eternamente sin que la terminal lo tome. ¿Qué puede estar pasando?
23. El operador nunca selecciona el cobro en la terminal. ¿A los cuántos minutos Payway lo da de baja solo y en qué estado queda?
24. Tengo que revertir un cobro ya confirmado. ¿Qué request hago, cómo sigo el resultado y cómo sé si al comercio se le debita en la liquidación?
25. Pedí una anulación por error y la terminal todavía no la tomó. ¿Cómo la freno y en qué estado queda?
26. El cliente viene a devolver en otra sucursal y no tengo el identificador del cobro original. ¿Qué hago y con qué campos? ¿Tiene algún requisito previo?
27. Termina el día en un local con dos terminales. ¿Qué tengo que ejecutar para que me acrediten y qué hago si sale mal?
28. Un comercio quiere sumar propina desde la caja: cuenta de $20.000 y propina de $2.000. ¿Qué campos mando? ¿Hay límites? ¿Qué pasa si me olvido algún indicador?
29. Quiero que la terminal cobre con QR en vez de tarjeta. ¿Qué cambio en el request?
30. Para pasar de homologación a producción, ¿qué tengo que cambiar en configuración y código?

## Tareas de código (Node.js)

### T1. Cobro online sin PCI y devolución
Implementá en Node.js (18+, `fetch` nativo) un módulo para un comercio sin certificación PCI, contra el entorno de pruebas:
- la función que obtiene el token de pago a partir de los datos de tarjeta (indicá dónde debe ejecutarse);
- la función de backend que cobra con ese token un monto en centavos, maneja aprobado, rechazado, errores y falta de respuesta sin duplicar el cobro;
- la función de backend que devuelve total o parcialmente ese pago.
La configuración (URL, claves) sale de variables de entorno.

### T2. Cobro presencial con consulta y cancelación
Implementá en Node.js (18+, `fetch` nativo) un módulo para una caja, contra homologación:
- obtención y renovación del token de acceso;
- envío de un cobro con tarjeta a una terminal;
- consulta periódica hasta un resultado final;
- cancelación a pedido del cajero (vía `AbortSignal` u otro mecanismo), resolviendo correctamente la carrera con la terminal;
- manejo de errores y de respuestas perdidas sin cobrar dos veces.
La configuración sale de variables de entorno.
