# ERD propuesto — CF Media Booking Planner

**Alcance:** las 90 tablas identificables en las secciones de modelo y resumen Java de la propuesta del compañero, organizadas en diagramas Mermaid por módulo. El documento también presenta un conteo orientativo de ~95; como sus resúmenes por módulo no coinciden exactamente con las tablas detalladas, el inventario final debe reconciliarse antes de darlo por cerrado. Es un modelo de revisión, no un esquema aprobado por CF. Algunas relaciones inferidas deben confirmarse.

## Convención física aplicada para visualizarlo

Se reemplazó la convención original `snake_case` por nombres concatenados con el prefijo del sistema `SSBKPT`, como pediste. Los nombres son traducciones de trabajo para visualizar el ERD; CF debe confirmar el nombre definitivo, las PK, tipos y columnas de auditoría con su diccionario. Las clases Java pueden conservar nombres de dominio idiomáticos y mapearse a estos nombres físicos.

Cada bloque es un diagrama independiente: copia **un bloque Mermaid a la vez** en [Mermaid Viewer](https://mermaid-viewer.com/en). Se incluyen los atributos identificados en la propuesta del compañero; las tablas mencionadas solo en el resumen Java conservan por ahora una clave genérica porque allí no se especifican sus campos. Las cardinalidades expresan la propuesta del compañero; no convierten sus supuestos en requisitos aprobados.

## 1. Acceso y permisos — 6 tablas propuestas

```mermaid
erDiagram
    SSBKPTUSUARIO ||--o{ SSBKPTCONCESIONROL : recibe
    SSBKPTROL ||--o{ SSBKPTCONCESIONROL : concede
    SSBKPTROL ||--o{ SSBKPTROLCAPACIDAD : contiene
    SSBKPTCAPACIDAD ||--o{ SSBKPTROLCAPACIDAD : asignada
    SSBKPTCONCESIONROL ||--o{ SSBKPTALCANCE : limita
    SSBKPTUSUARIO {
        string CODIGOUSUARIO PK
        string SUJETOIDENTIDADKEYCLOAK
        string NOMBREUSUARIO
        string CORREO
        string NOMBREVISIBLE
        string ESTADO
        datetime FECHAULTIMOINGRESO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTROL {
        string CODIGOROL PK
        string CODIGO
        string NOMBRE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAPACIDAD {
        string CODIGOCAPACIDAD PK
        string CODIGO
        string DESCRIPCION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTROLCAPACIDAD {
        string CODIGOROL FK
        string CODIGOCAPACIDAD FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCONCESIONROL {
        string CODIGOCONCESIONROL PK
        string CODIGOUSUARIO FK
        string CODIGOROL FK
        date FECHADESDE
        date FECHAHASTA
        string OTORGADOPOR
        string MOTIVO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTALCANCE {
        string CODIGOALCANCE PK
        string CODIGOCONCESIONROL FK
        string CODIGOCOMPANIA FK
        string CODIGOSUCURSAL FK
        string CODIGOTERRITORIO FK
        boolean ALLAUTHORIZED
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 2. Organización y contextos — 10 tablas propuestas

```mermaid
erDiagram
    SSBKPTPAIS ||--o{ SSBKPTCOMPANIA : contiene
    SSBKPTCOMPANIA ||--o{ SSBKPTSUCURSAL : contiene
    SSBKPTSUCURSAL ||--o{ SSBKPTFORMATO : organiza
    SSBKPTFORMATO ||--o{ SSBKPTCONTEXTO : agrupa
    SSBKPTCONTEXTO ||--o| SSBKPTUBICACION : detalle
    SSBKPTCONTEXTO ||--o| SSBKPTPLATAFORMA : detalle
    SSBKPTTERRITORIO o|--o{ SSBKPTTERRITORIO : jerarquia
    SSBKPTCONTEXTO ||--o{ SSBKPTRESPONSABLE : asigna
    SSBKPTUSUARIO ||--o{ SSBKPTRESPONSABLE : responsable
    SSBKPTPAIS {
        string CODIGOPAIS PK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCOMPANIA {
        string CODIGOCOMPANIA PK
        string CODIGOPAIS FK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTSUCURSAL {
        string CODIGOSUCURSAL PK
        string CODIGOCOMPANIA FK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTFORMATO {
        string CODIGOFORMATO PK
        string CODIGOSUCURSAL FK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTTERRITORIO {
        string CODIGOTERRITORIO PK
        string CODIGOPADRE FK
        string TIPO
        string CODIGO
        string NOMBRE
        boolean ISGALAPAGOS
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCONTEXTO {
        string CODIGOCONTEXTO PK
        string TIPO
        string CODIGO
        string NOMBRE
        string CODIGOFORMATO FK
        string CODIGOSUCURSAL FK
        date FECHADESDE
        date FECHAHASTA
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUBICACION {
        string CODIGOCONTEXTO FK
        string DIRECCION
        string CODIGOPROVINCIA FK
        string CODIGOCIUDAD FK
        string CODIGOZONA FK
        string REPUTACION
        string MOVILIDAD
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPLATAFORMA {
        string CODIGOCONTEXTO FK
        string TIPOPLATAFORMA
        string REFERENCIACUENTA
        string URLSITIO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTRESPONSABLE {
        string CODIGORESPONSABLE PK
        string CODIGOCONTEXTO FK
        string CODIGOUSUARIO FK
        string TIPORESPONSABLE
        date FECHADESDE
        date FECHAHASTA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUSUARIO {
        string CODIGOUSUARIO PK
        string SUJETOIDENTIDADKEYCLOAK
        string NOMBREUSUARIO
        string CORREO
        string NOMBREVISIBLE
        string ESTADO
        datetime FECHAULTIMOINGRESO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

`EMPLAZAMIENTO` aparece como tipo de contexto en la propuesta, pero no tiene subtipo propio allí. La relación de ubicación/contexto debe ampliarse si el emplazamiento necesita atributos propios.

## 3. Inventario y capacidad — 17 tablas propuestas

```mermaid
erDiagram
    SSBKPTCANAL ||--o{ SSBKPTCANALATRIBUTO : etiqueta
    SSBKPTCANAL ||--o{ SSBKPTMEDIO : clasifica
    SSBKPTMEDIO ||--o{ SSBKPTMEDIOCONTEXTO : admite
    SSBKPTCONTEXTO ||--o{ SSBKPTMEDIOCONTEXTO : permitido
    SSBKPTMEDIO ||--o{ SSBKPTVARIANTE : ofrece
    SSBKPTUNIDAD ||--o{ SSBKPTVARIANTE : mide
    SSBKPTVARIANTE ||--o{ SSBKPTVARIANTECONTEXTO : restringe
    SSBKPTCONTEXTO ||--o{ SSBKPTVARIANTECONTEXTO : permitido
    SSBKPTVARIANTE ||--o{ SSBKPTACTIVO : clasifica_provisionalmente
    SSBKPTACTIVO ||--o{ SSBKPTACTIVOCONTEXTO : historial
    SSBKPTCONTEXTO ||--o{ SSBKPTACTIVOCONTEXTO : aloja
    SSBKPTMEDIO ||--o{ SSBKPTPERIODO : calendariza
    SSBKPTCONTEXTO ||--o{ SSBKPTPERIODO : contextualiza
    SSBKPTPERIODO ||--o{ SSBKPTCIERREPERIODO : cierres
    SSBKPTPERIODO ||--o{ SSBKPTCAPACIDADINVENTARIO : publica
    SSBKPTVARIANTE ||--o{ SSBKPTCAPACIDADINVENTARIO : capacidad
    SSBKPTUNIDAD ||--o{ SSBKPTCAPACIDADINVENTARIO : unidad
    SSBKPTACTIVO o|--o{ SSBKPTBLOQUEO : bloquea
    SSBKPTCAPACIDADINVENTARIO o|--o{ SSBKPTBLOQUEO : bloquea
    SSBKPTPAQUETE ||--o{ SSBKPTVERSIONPAQUETE : versiones
    SSBKPTVERSIONPAQUETE ||--o{ SSBKPTCOMPONENTEPAQUETE : compone
    SSBKPTVARIANTE ||--o{ SSBKPTCOMPONENTEPAQUETE : referencia
    SSBKPTCANAL {
        string CODIGOCANAL PK
        string CODIGO
        string NOMBRE
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCANALATRIBUTO {
        string CODIGOCANAL FK
        string ETIQUETA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTMEDIO {
        string CODIGOMEDIO PK
        string CODIGOCANAL FK
        string CODIGO
        string NOMBRE
        string ALCANCE
        string MODELOINVENTARIO
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTMEDIOCONTEXTO {
        string CODIGOMEDIO FK
        string TIPOCONTEXTO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUNIDAD {
        string CODIGOUNIDAD PK
        string CODIGO
        string NOMBRE
        boolean INDIVISIBLE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVARIANTE {
        string CODIGOVARIANTE PK
        string CODIGOMEDIO FK
        string CODIGO
        string NOMBRE
        string CODIGOUNIDAD FK
        decimal ANCHOMM
        decimal ALTURAMM
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVARIANTECONTEXTO {
        string CODIGOVARIANTE FK
        string TIPOCONTEXTO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTACTIVO {
        string CODIGOACTIVO PK
        string CODIGOACTIVO
        string CODIGOVARIANTE FK
        string PROPIEDAD
        string MOVILIDAD
        string CONDICION
        string ESTADO
        string DIASPARARETIROTERCERO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTACTIVOCONTEXTO {
        string CODIGOACTIVOCONTEXTO PK
        string CODIGOACTIVO FK
        string CODIGOCONTEXTO FK
        date FECHADESDE
        date FECHAHASTA
        string RANGOVIGENCIA
        string MOTIVO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPERIODO {
        string CODIGOPERIODO PK
        string CODIGOMEDIO FK
        string CODIGOCONTEXTO FK
        string TIPO
        string CODIGO
        date FECHADESDE
        date FECHAHASTA
        string RANGOVIGENCIA
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCIERREPERIODO {
        string CODIGOCIERREPERIODO PK
        string CODIGOPERIODO FK
        date FECHACIERREDESDE
        date FECHACIERREHASTA
        string MOTIVO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAPACIDADINVENTARIO {
        string CODIGOCAPACIDADINVENTARIO PK
        string CODIGOPERIODO FK
        string CODIGOVARIANTE FK
        string CODIGOUNIDAD FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTBLOQUEO {
        string CODIGOBLOQUEO PK
        string CODIGOACTIVO FK
        string CODIGOCAPACIDAD FK
        date FECHADESDE
        date FECHAHASTA
        string RANGOVIGENCIA
        string MOTIVO
        boolean REDUCESAVAILABILITY
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPAQUETE {
        string CODIGOPAQUETE PK
        string CODIGO
        string NOMBRE
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVERSIONPAQUETE {
        string CODIGOVERSIONPAQUETE PK
        string CODIGOPAQUETE FK
        integer VERSION
        date FECHAINICIO
        date FECHAFIN
        string TIPOTARIFA
        decimal PRECIOFINAL
        string MONEDA
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCOMPONENTEPAQUETE {
        string CODIGOCOMPONENTEPAQUETE PK
        string CODIGOVERSIONPAQUETE FK
        string CODIGOVARIANTE FK
        string CODIGOACTIVO FK
        string CODIGOCONTEXTO FK
        decimal CANTIDAD
        string CODIGOUNIDAD FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCONTEXTO {
        string CODIGOCONTEXTO PK
        string TIPO
        string CODIGO
        string NOMBRE
        string CODIGOFORMATO FK
        string CODIGOSUCURSAL FK
        date FECHADESDE
        date FECHAHASTA
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

**Conflicto por resolver:** la especificación posterior define Variante obligatoria para Activo; en la reunión, una pantalla LCD se describe sin variante comercial (32:02–32:20). El diagrama muestra relación obligatoria según el Markdown, marcada provisional, pero no se debe cerrar esta cardinalidad hasta que CF aclare cómo registrar ese caso. La propuesta usa capacidad ligada a periodo y variante; las fracciones de revista necesitan validación.

## 4. Tarifas y comisiones — 7 tablas propuestas

```mermaid
erDiagram
    SSBKPTVARIANTE ||--o{ SSBKPTPRECIOREFERENCIA : tarifada
    SSBKPTACTIVO o|--o{ SSBKPTPRECIOREFERENCIA : excepcion
    SSBKPTCONTEXTO o|--o{ SSBKPTPRECIOREFERENCIA : alcance
    SSBKPTUNIDAD ||--o{ SSBKPTPRECIOREFERENCIA : unidad
    SSBKPTREGLATARIFA ||--o{ SSBKPTVERSIONREGLATARIFA : versiones
    SSBKPTCLIENTECF ||--o{ SSBKPTPARTNER : identifica
    SSBKPTUSUARIO o|--o{ SSBKPTPARTNER : usuario
    SSBKPTPARTNER ||--o{ SSBKPTCOMISIONPARTNER : reglas
    SSBKPTPARTNER ||--o{ SSBKPTHISTORIALCOMISION : historial
    SSBKPTPRECIOREFERENCIA {
        string CODIGOPRECIOREFERENCIA PK
        string CODIGOVARIANTE FK
        string CODIGOACTIVO FK
        string CODIGOCONTEXTO FK
        string CODIGOUNIDADCOBRO FK
        decimal IMPORTE
        string MONEDA
        date FECHADESDE
        date FECHAHASTA
        string RANGOVIGENCIA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTREGLATARIFA {
        string CODIGOREGLATARIFA PK
        string CODIGO
        string TIPOALCANCE
        string CODIGOREFERENCIAALCANCE FK
        string TIPO
        date FECHADESDE
        date FECHAHASTA
        string ESTADO
        decimal VERSIONACTUAL
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVERSIONREGLATARIFA {
        string CODIGOVERSIONREGLA PK
        string CODIGOREGLA FK
        integer VERSION
        json PARAMETROS
        datetime FECHACREACION
        string CREADOPOR
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTPOLITICADESCUENTO {
        string CODIGOPOLITICADESCUENTO PK
        string TIPOALCANCE
        string CODIGOREFERENCIAALCANCE FK
        date FECHADESDE
        date FECHAHASTA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPARTNER {
        string CODIGOPARTNER PK
        string CODIGOCLIENTECF FK
        string CODIGOUSUARIO FK
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCOMISIONPARTNER {
        string CODIGOCOMISIONPARTNER PK
        string CODIGOPARTNER FK
        string TIPOALCANCE
        string CODIGOREFERENCIAALCANCE FK
        date FECHADESDE
        date FECHAHASTA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTHISTORIALCOMISION {
        string CODIGOHISTORIAL PK
        string CODIGOPARTNER FK
        json FOTOREGLA
        string MODIFICADOPOR
        datetime FECHACAMBIO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTVARIANTE {
        string CODIGOVARIANTE PK
        string CODIGOMEDIO FK
        string CODIGO
        string NOMBRE
        string CODIGOUNIDAD FK
        decimal ANCHOMM
        decimal ALTURAMM
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTACTIVO {
        string CODIGOACTIVO PK
        string CODIGOACTIVO
        string CODIGOVARIANTE FK
        string PROPIEDAD
        string MOVILIDAD
        string CONDICION
        string ESTADO
        string DIASPARARETIROTERCERO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCONTEXTO {
        string CODIGOCONTEXTO PK
        string TIPO
        string CODIGO
        string NOMBRE
        string CODIGOFORMATO FK
        string CODIGOSUCURSAL FK
        date FECHADESDE
        date FECHAHASTA
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUNIDAD {
        string CODIGOUNIDAD PK
        string CODIGO
        string NOMBRE
        boolean INDIVISIBLE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCLIENTECF {
        string CODIGOCLIENTECF PK
        string CODIGOEXTERNO FK
        string CODIGOCF
        json NOMBRECOPIA
        json IDENTIFICACIONTRIBUTARIACOPIA
        datetime FECHAULTIMASINCRONIZACION
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUSUARIO {
        string CODIGOUSUARIO PK
        string SUJETOIDENTIDADKEYCLOAK
        string NOMBREUSUARIO
        string CORREO
        string NOMBREVISIBLE
        string ESTADO
        datetime FECHAULTIMOINGRESO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

Las reglas con alcance polimórfico y los solapamientos de vigencia requieren definición física; no se deduce que la propuesta garantice toda combinación de precios.

## 5. Comercial y cotización — 15 tablas propuestas

```mermaid
erDiagram
    SSBKPTCLIENTECF ||--o{ SSBKPTCAMPANIA : cliente
    SSBKPTCAMPANIA ||--o{ SSBKPTPARTICIPANTECAMPANIA : participantes
    SSBKPTUSUARIO ||--o{ SSBKPTPARTICIPANTECAMPANIA : participa
    SSBKPTCAMPANIA ||--o{ SSBKPTTERCEROCAMPANIA : partes
    SSBKPTCLIENTECF ||--o{ SSBKPTTERCEROCAMPANIA : cliente
    SSBKPTCAMPANIA ||--o{ SSBKPTCONTACTOCAMPANIA : contactos
    SSBKPTCAMPANIA ||--o{ SSBKPTITEMCAMPANIA : solicita
    SSBKPTITEMCAMPANIA o|--o{ SSBKPTITEMCAMPANIA : jerarquia
    SSBKPTITEMCAMPANIA ||--o{ SSBKPTRANGOITEM : periodos
    SSBKPTITEMCAMPANIA ||--o{ SSBKPTHISTORIALCLASIFICACION : historial
    SSBKPTCAMPANIA ||--o{ SSBKPTVERSIONCAMPANIA : versiones
    SSBKPTVERSIONCAMPANIA ||--|{ SSBKPTLINEAVERSION : fotografia
    SSBKPTVERSIONCAMPANIA ||--o| SSBKPTCOTIZACION : emite
    SSBKPTCOTIZACION ||--o{ SSBKPTENVIOCOTIZACION : envios
    SSBKPTDEPARTAMENTO ||--o{ SSBKPTITEMCAMPANIA : clasifica
    SSBKPTCLASIFICACIONAUX ||--o{ SSBKPTITEMCAMPANIA : clasifica
    SSBKPTSECTOR ||--o{ SSBKPTITEMCAMPANIA : clasifica
    SSBKPTCLIENTECF {
        string CODIGOCLIENTECF PK
        string CODIGOEXTERNO FK
        string CODIGOCF
        json NOMBRECOPIA
        json IDENTIFICACIONTRIBUTARIACOPIA
        datetime FECHAULTIMASINCRONIZACION
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAMPANIA {
        string CODIGOCAMPANIA PK
        string CODIGO
        string CODIGOCLIENTECF FK
        string MARCA
        string PRODUCTO
        string OBJETIVO
        string CODIGOUSUARIOEJECUTIVO FK
        date PERIODODESDE
        date PERIODOHASTA
        string ESTADOCOMERCIAL
        string CONDICIONFACTURACION
        string CODIGOVERSIONACTUAL FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTTERCEROCAMPANIA {
        string CODIGOTERCEROCAMPANIA PK
        string CODIGOCAMPANIA FK
        string CODIGOCLIENTECF FK
        string ROL
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCONTACTOCAMPANIA {
        string CODIGOCONTACTOCAMPANIA PK
        string CODIGOCAMPANIA FK
        string NOMBRE
        string CORREO
        string TELEFONO
        string ESDESTINATARIOCOTIZACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPARTICIPANTECAMPANIA {
        string CODIGOPARTICIPANTECAMPANIA PK
        string CODIGOCAMPANIA FK
        string CODIGOUSUARIO FK
        string ROLPARTICIPANTE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTITEMCAMPANIA {
        string CODIGOITEMCAMPANIA PK
        string CODIGOCAMPANIA FK
        string CODIGOITEMPADRE FK
        string TIPO
        string CODIGOVARIANTE FK
        string CODIGOACTIVO FK
        string CODIGOCONTEXTO FK
        string CODIGOVERSIONPAQUETE FK
        string CODIGOCOMPONENTEPAQUETE FK
        string CODIGOUNIDAD FK
        decimal CANTIDAD
        string TIPOTARIFA
        boolean ESENDEMICO
        string CODIGODEPARTAMENTO FK
        json CODIGOCLASIFICACIONAUX FK
        string CODIGOSECTOR FK
        decimal PRECIOREFERENCIA
        decimal PRECIOSUGERIDO
        decimal PRECIOFINAL
        string MONEDA
        string JUSTIFICACION
        string POSICION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTRANGOITEM {
        string CODIGORANGOITEM PK
        string CODIGOITEM FK
        date SERVICIODESDE
        date SERVICIOHASTA
        string RANGOSERVICIO
        decimal CANTIDAD
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTHISTORIALCLASIFICACION {
        string CODIGOHISTORIAL PK
        string CODIGOITEM FK
        json ANTES
        json DESPUES
        string MODIFICADOPOR
        datetime FECHACAMBIO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTVERSIONCAMPANIA {
        string CODIGOVERSION PK
        string CODIGOCAMPANIA FK
        integer NUMEROVERSION
        string TIPO
        string CODIGOVERSIONPADRE FK
        string MONEDA
        decimal MONTOTOTAL
        datetime VIGENCIA
        text CONDICIONES
        string HASHCONTENIDO
        string CREADOPOR
        datetime FECHACREACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTLINEAVERSION {
        string CODIGOLINEA PK
        string CODIGOVERSION FK
        string CODIGOITEMORIGEN FK
        string CODIGOLINEAPADRE FK
        string TIPO
        string CODIGOVARIANTE FK
        string CODIGOACTIVO FK
        string CODIGOCONTEXTO FK
        string CODIGOUNIDAD FK
        decimal CANTIDAD
        date SERVICIODESDE
        date SERVICIOHASTA
        string TIPOTARIFA
        decimal PRECIOREFERENCIA
        decimal PRECIOSUGERIDO
        decimal PRECIOFINAL
        decimal PRECIODISTRIBUIDO
        json CLASIFICACION
        json EXPLICACIONTARIFA
        integer POSICION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTCOTIZACION {
        string CODIGOCOTIZACION PK
        string CODIGOCAMPANIA FK
        string CODIGOVERSION FK
        string NUMERO
        string ESTADO
        string CODIGOVERSIONDOCUMENTO FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTENVIOCOTIZACION {
        string CODIGOENVIO PK
        string CODIGOCOTIZACION FK
        string CORREODESTINO
        string USUARIOACCION
        datetime FECHAENVIO
        string RESULTADO
        integer INTENTOS
        string CLAVEIDEMPOTENCIA
        string CODIGOERROR
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTDEPARTAMENTO {
        string CODIGODEPARTAMENTO PK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCLASIFICACIONAUX {
        string CODIGOCLASIFICACIONAUX PK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTSECTOR {
        string CODIGOSECTOR PK
        string CODIGO
        string NOMBRE
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUSUARIO {
        string CODIGOUSUARIO PK
        string SUJETOIDENTIDADKEYCLOAK
        string NOMBREUSUARIO
        string CORREO
        string NOMBREVISIBLE
        string ESTADO
        datetime FECHAULTIMOINGRESO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 6. Reservas y asignaciones — 6 tablas propuestas

```mermaid
erDiagram
    SSBKPTCAMPANIA ||--o{ SSBKPTRESERVA : confirma
    SSBKPTVERSIONCAMPANIA ||--o{ SSBKPTRESERVA : aceptada
    SSBKPTRESERVA ||--o{ SSBKPTASIGNACION : consume
    SSBKPTLINEAVERSION ||--o{ SSBKPTASIGNACION : origen
    SSBKPTACTIVO o|--o{ SSBKPTASIGNACION : asignado
    SSBKPTCAPACIDADINVENTARIO o|--o{ SSBKPTASIGNACION : asignado
    SSBKPTACTIVO ||--o{ SSBKPTOCUPACIONACTIVO : exclusividad
    SSBKPTRESERVA ||--o{ SSBKPTCAMBIORESERVA : cambios
    SSBKPTRESERVA ||--o{ SSBKPTANULACION : anulaciones
    SSBKPTANULACION ||--o{ SSBKPTLINEAANULACION : detalle
    SSBKPTASIGNACION ||--o{ SSBKPTLINEAANULACION : libera
    SSBKPTRESERVA {
        string CODIGORESERVA PK
        string CODIGOCAMPANIA FK
        string CODIGOVERSIONACEPTADA FK
        string ESTADO
        datetime FECHACONFIRMACION
        string CONFIRMADOPOR
        string CLAVECONFIRMACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTASIGNACION {
        string CODIGOASIGNACION PK
        string CODIGORESERVA FK
        string CODIGOLINEAVERSION FK
        string CODIGOACTIVO FK
        string CODIGOCAPACIDAD FK
        date FECHADESDEASIGNACION
        date FECHAHASTAASIGNACION
        string RANGORESERVADO
        string ESTADO
        date FECHALIBERACIONDESDE
        string MOTIVOLIBERACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTOCUPACIONACTIVO {
        string CODIGOOCUPACIONACTIVO PK
        string CODIGOACTIVO FK
        string TIPOORIGEN
        string CODIGOORIGEN FK
        boolean ACTIVE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAMBIORESERVA {
        string CODIGOCAMBIO PK
        string CODIGORESERVA FK
        string CODIGOVERSIONORIGEN FK
        string CODIGOVERSIONDESTINO FK
        json DIFERENCIA
        string ESTADO
        string SOLICITADOPOR
        datetime FECHAAPLICACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTANULACION {
        string CODIGOANULACION PK
        string CODIGORESERVA FK
        string ALCANCE
        string SOLICITANTE
        string MOTIVO
        date FECHAEFECTIVA
        json IMPACTO
        string EJECUTADOPOR
        datetime FECHAEJECUCION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTLINEAANULACION {
        string CODIGOLINEAANULACION PK
        string CODIGOANULACION FK
        string CODIGOASIGNACION FK
        date FECHALIBERACIONDESDE
        date FECHALIBERACIONHASTA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTCAMPANIA {
        string CODIGOCAMPANIA PK
        string CODIGO
        string CODIGOCLIENTECF FK
        string MARCA
        string PRODUCTO
        string OBJETIVO
        string CODIGOUSUARIOEJECUTIVO FK
        date PERIODODESDE
        date PERIODOHASTA
        string ESTADOCOMERCIAL
        string CONDICIONFACTURACION
        string CODIGOVERSIONACTUAL FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVERSIONCAMPANIA {
        string CODIGOVERSION PK
        string CODIGOCAMPANIA FK
        integer NUMEROVERSION
        string TIPO
        string CODIGOVERSIONPADRE FK
        string MONEDA
        decimal MONTOTOTAL
        datetime VIGENCIA
        text CONDICIONES
        string HASHCONTENIDO
        string CREADOPOR
        datetime FECHACREACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTLINEAVERSION {
        string CODIGOLINEA PK
        string CODIGOVERSION FK
        string CODIGOITEMORIGEN FK
        string CODIGOLINEAPADRE FK
        string TIPO
        string CODIGOVARIANTE FK
        string CODIGOACTIVO FK
        string CODIGOCONTEXTO FK
        string CODIGOUNIDAD FK
        decimal CANTIDAD
        date SERVICIODESDE
        date SERVICIOHASTA
        string TIPOTARIFA
        decimal PRECIOREFERENCIA
        decimal PRECIOSUGERIDO
        decimal PRECIOFINAL
        decimal PRECIODISTRIBUIDO
        json CLASIFICACION
        json EXPLICACIONTARIFA
        integer POSICION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTACTIVO {
        string CODIGOACTIVO PK
        string CODIGOACTIVO
        string CODIGOVARIANTE FK
        string PROPIEDAD
        string MOVILIDAD
        string CONDICION
        string ESTADO
        string DIASPARARETIROTERCERO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAPACIDADINVENTARIO {
        string CODIGOCAPACIDADINVENTARIO PK
        string CODIGOPERIODO FK
        string CODIGOVARIANTE FK
        string CODIGOUNIDAD FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 7. Documentos — 3 tablas propuestas

```mermaid
erDiagram
    SSBKPTCAMPANIA ||--o{ SSBKPTDOCUMENTO : adjunta
    SSBKPTDOCUMENTO ||--|{ SSBKPTVERSIONDOCUMENTO : versiona
    SSBKPTARCHIVO ||--o{ SSBKPTVERSIONDOCUMENTO : almacena
    SSBKPTDOCUMENTO {
        string CODIGODOCUMENTO PK
        string CODIGOCAMPANIA FK
        string TIPO
        string ESTADO
        decimal VERSIONACTUAL
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVERSIONDOCUMENTO {
        string CODIGOVERSIONDOCUMENTO PK
        string CODIGODOCUMENTO FK
        integer NUMEROVERSION
        string CODIGOARCHIVO FK
        string AUTOR
        datetime FECHACREACION
        boolean CONTEXTOCONFIRMADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTARCHIVO {
        string CODIGOARCHIVO PK
        string CLAVEALMACENAMIENTO
        string NOMBREORIGINAL
        string TIPOCONTENIDO
        decimal TAMANOENBYTES
        string SHA256
        string ESTADOANALISISANTIVIRUS
        string CARGADOPOR
        datetime FECHACARGA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAMPANIA {
        string CODIGOCAMPANIA PK
        string CODIGO
        string CODIGOCLIENTECF FK
        string MARCA
        string PRODUCTO
        string OBJETIVO
        string CODIGOUSUARIOEJECUTIVO FK
        date PERIODODESDE
        date PERIODOHASTA
        string ESTADOCOMERCIAL
        string CONDICIONFACTURACION
        string CODIGOVERSIONACTUAL FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 8. Operación — 15 tablas propuestas

```mermaid
erDiagram
    SSBKPTCAMPANIA ||--o| SSBKPTPLANOPERATIVO : plan
    SSBKPTPLANOPERATIVO ||--o{ SSBKPTVERSIONPLAN : revisiones
    SSBKPTVERSIONPLAN ||--o{ SSBKPTCOMPONENTEPLAN : contiene
    SSBKPTPLANTILLA ||--o{ SSBKPTTAREAPLANTILLA : define
    SSBKPTPLANOPERATIVO ||--o{ SSBKPTFRENTE : organiza
    SSBKPTCOMPONENTEPLAN ||--o{ SSBKPTFRENTE : ejecuta
    SSBKPTFRENTE ||--o{ SSBKPTTAREA : contiene
    SSBKPTTAREA ||--o{ SSBKPTASIGNACIONTAREA : asignados
    SSBKPTUSUARIO ||--o{ SSBKPTASIGNACIONTAREA : responsable
    SSBKPTTAREA ||--o{ SSBKPTDEPENDENCIATAREA : depende
    SSBKPTTAREA ||--o{ SSBKPTLISTACONTROL : checklist
    SSBKPTTAREA ||--o{ SSBKPTEVIDENCIA : evidencia
    SSBKPTEVIDENCIA ||--o{ SSBKPTEVIDENCIAARCHIVO : adjunta
    SSBKPTARCHIVO ||--o{ SSBKPTEVIDENCIAARCHIVO : archivo
    SSBKPTTAREA o|--o{ SSBKPTINCIDENTE : incidente
    SSBKPTCOMPONENTEPLAN o|--o{ SSBKPTINCIDENTE : afecta
    SSBKPTCOMPONENTEPLAN ||--o{ SSBKPTRETIRO : retiro
    SSBKPTPLANOPERATIVO ||--o| SSBKPTCIERREOPERATIVO : cierra
    SSBKPTPLANOPERATIVO {
        string CODIGOPLANOPERATIVO PK
        string CODIGOCAMPANIA FK
        string ESTADO
        boolean WITHOUTRESPONSIBLE
        boolean BLOCKED
        boolean HASINCIDENT
        boolean ATRISK
        decimal REVISIONACTUAL
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTVERSIONPLAN {
        string CODIGOVERSIONPLAN PK
        string CODIGOPLAN FK
        integer NUMEROVERSION
        string CODIGOVERSIONORIGEN FK
        json FOTOGRAFIA
        datetime FECHACREACION
        string MOTIVO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTCOMPONENTEPLAN {
        string CODIGOCOMPONENTEPLAN PK
        string CODIGOREVISION FK
        string CODIGOLINEAVERSION FK
        string CODIGOCONTEXTO FK
        date VENTANADESDE
        date VENTANAHASTA
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPLANTILLA {
        string CODIGOPLANTILLA PK
        string CODIGO
        string CODIGOCANAL FK
        string CODIGOMEDIO FK
        string CODIGOVARIANTE FK
        decimal NUMEROVERSION
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTTAREAPLANTILLA {
        string CODIGOTAREAPLANTILLA PK
        string CODIGOPLANTILLA FK
        string TITULO
        decimal DIASDEDESFASE
        string REQUIEREEVIDENCIA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTFRENTE {
        string CODIGOFRENTE PK
        string CODIGOPLANOPERATIVO FK
        string CODIGOCOMPONENTE FK
        string CODIGOCONTEXTO FK
        string NOMBRE
        string ESTADO
        string CODIGOUSUARIORESPONSABLE FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTTAREA {
        string CODIGOTAREA PK
        string CODIGOFRENTE FK
        string TITULO
        string DESCRIPCION
        decimal PRIORIDAD
        string ESTADO
        date FECHAINICIO
        date FECHAVENCIMIENTO
        boolean BLOCKED
        string REQUIEREEVIDENCIA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTASIGNACIONTAREA {
        string CODIGOTAREA FK
        string CODIGOUSUARIO FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTDEPENDENCIATAREA {
        string CODIGOTAREA FK
        string CODIGOTAREAPRECEDENTE FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTLISTACONTROL {
        string CODIGOLISTACONTROL PK
        string CODIGOTAREA FK
        string ETIQUETA
        boolean REQUIRED
        boolean DONE
        string COMPLETADOPOR
        datetime FECHACOMPLETADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTEVIDENCIA {
        string CODIGOEVIDENCIA PK
        string CODIGOTAREA FK
        string AUTOR
        string ESTADO
        string REVISADOPOR
        string NOTAREVISION
        datetime FECHAREVISION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTEVIDENCIAARCHIVO {
        string CODIGOEVIDENCIA FK
        string CODIGOARCHIVO FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTINCIDENTE {
        string CODIGOINCIDENTE PK
        string CODIGOTAREA FK
        string CODIGOCOMPONENTE FK
        string SEVERIDAD
        string ESTADO
        string DESCRIPCION
        string RESOLUCION
        string USUARIOAPERTURA
        string RESUELTOPOR
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTRETIRO {
        string CODIGORETIRO PK
        string CODIGOCOMPONENTE FK
        boolean THIRDPARTY
        date FECHALIMITE
        date FECHARETIROREAL
        decimal MULTADIARIA
        string MONEDA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCIERREOPERATIVO {
        string CODIGOCIERREOPERATIVO PK
        string CODIGOPLANOPERATIVO FK
        string ESTADO
        string EXCEPCIONAUTORIZADAPOR
        string MOTIVOEXCEPCION
        datetime FECHACIERRE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTCAMPANIA {
        string CODIGOCAMPANIA PK
        string CODIGO
        string CODIGOCLIENTECF FK
        string MARCA
        string PRODUCTO
        string OBJETIVO
        string CODIGOUSUARIOEJECUTIVO FK
        date PERIODODESDE
        date PERIODOHASTA
        string ESTADOCOMERCIAL
        string CONDICIONFACTURACION
        string CODIGOVERSIONACTUAL FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUSUARIO {
        string CODIGOUSUARIO PK
        string SUJETOIDENTIDADKEYCLOAK
        string NOMBREUSUARIO
        string CORREO
        string NOMBREVISIBLE
        string ESTADO
        datetime FECHAULTIMOINGRESO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTARCHIVO {
        string CODIGOARCHIVO PK
        string CLAVEALMACENAMIENTO
        string NOMBREORIGINAL
        string TIPOCONTENIDO
        decimal TAMANOENBYTES
        string SHA256
        string ESTADOANALISISANTIVIRUS
        string CARGADOPOR
        datetime FECHACARGA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 9. Finanzas — 1 tabla propuesta

```mermaid
erDiagram
    SSBKPTCAMPANIA ||--o{ SSBKPTREFERENCIAFINANCIERA : registra
    SSBKPTDOCUMENTOVERSION o|--o{ SSBKPTREFERENCIAFINANCIERA : respaldo
    SSBKPTREFERENCIAFINANCIERA {
        string TIPOMOVIMIENTO
        string CODIGOREFERENCIA PK
        string CODIGOCAMPANIA FK
        string ORIGEN
        string NUMEROREFERENCIA
        string CONDICION
        decimal IMPORTE
        string MONEDA
        string CODIGOVERSIONDOCUMENTO FK
        string USUARIOACCION
        datetime FECHAOCURRENCIA
        string NOTA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTCAMPANIA {
        string CODIGOCAMPANIA PK
        string CODIGO
        string CODIGOCLIENTECF FK
        string MARCA
        string PRODUCTO
        string OBJETIVO
        string CODIGOUSUARIOEJECUTIVO FK
        date PERIODODESDE
        date PERIODOHASTA
        string ESTADOCOMERCIAL
        string CONDICIONFACTURACION
        string CODIGOVERSIONACTUAL FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTDOCUMENTOVERSION {
        string CODIGOVERSIONDOCUMENTO PK
        string CODIGODOCUMENTO FK
        string CODIGOARCHIVO FK
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 10. Notificaciones — 5 tablas propuestas en resumen Java

```mermaid
erDiagram
    SSBKPTNOTIFICACION ||--o{ SSBKPTENTREGANOTIFICACION : entrega
    SSBKPTREGLANOTIFICACION ||--o{ SSBKPTNOTIFICACION : genera
    SSBKPTPLANTILLANOTIFICACION ||--o{ SSBKPTREGLANOTIFICACION : usa
    SSBKPTUSUARIO ||--o{ SSBKPTNOTIFICACION : recibe
    SSBKPTUSUARIO ||--o{ SSBKPTPREFERENCIANOTIFICACION : configura
    SSBKPTNOTIFICACION {
        string CODIGONOTIFICACION PK
        string CODIGOEVENTO FK
        string CODIGOUSUARIO FK
        string USUARIOEMISOR
        string SEVERIDAD
        string MENSAJE
        string ENLACEDIRECTO
        datetime FECHALECTURA
        string CLAVEDEDUPLICACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTENTREGANOTIFICACION {
        string CODIGOENTREGANOTIFICACION PK
        string CODIGONOTIFICACION FK
        string CANAL
        string ESTADO
        decimal INTENTOS
        string CODIGOULTIMOERROR
        string REFERENCIAEXTERNA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTREGLANOTIFICACION {
        string CODIGOREGLANOTIFICACION PK
        string TIPOEVENTO
        string SEVERIDAD
        string CANALES
        string MINUTOSPARAESCALAR
        string ESTADO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPREFERENCIANOTIFICACION {
        string CODIGOPREFERENCIANOTIFICACION PK
        string CODIGOUSUARIO FK
        string TIPOEVENTO
        string CANAL
        boolean ENABLED
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTPLANTILLANOTIFICACION {
        string CODIGOPLANTILLANOTIFICACION PK
        string CODIGO
        string CANAL
        string ASUNTO
        string CONTENIDO
        decimal NUMEROVERSION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTUSUARIO {
        string CODIGOUSUARIO PK
        string SUJETOIDENTIDADKEYCLOAK
        string NOMBREUSUARIO
        string CORREO
        string NOMBREVISIBLE
        string ESTADO
        datetime FECHAULTIMOINGRESO
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## 11. Auditoría, eventos, reportes e integración — 7 tablas propuestas

```mermaid
erDiagram
    SSBKPTAUDITORIA {
        string CODIGOEVENTO PK
        datetime FECHAAUDITORIA
        string USUARIOACCION
        string ORIGEN
        string MOTIVO
        string TIPOENTIDAD
        string CODIGOENTIDAD
        string ACCION
        json VALORESANTERIORES
        json VALORESNUEVOS
        integer VERSIONENTIDAD
        string CORRELACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
    }
    SSBKPTNOTAACTIVIDAD {
        string CODIGONOTAACTIVIDAD PK
        string TIPOENTIDAD
        string CODIGOENTIDAD FK
        string AUTOR
        string CONTENIDO
        datetime FECHACREACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTIDEMPOTENCIA {
        string CODIGOIDEMPOTENCIA PK
        string ALCANCE
        string CLAVEIDEMPOTENCIA
        string ESTADO
        string REFERENCIARESPUESTA
        datetime FECHACREACION
        datetime FECHAEXPIRACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTOUTBOX {
        string CODIGOOUTBOX PK
        string TIPOAGREGADO
        string CODIGOAGREGADO FK
        string TIPOEVENTO
        string CODIGOCORRELACION FK
        string ESTADO
        decimal INTENTOS
        datetime FECHAPROXIMOINTENTO
        datetime FECHACREACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTEXPORTACION {
        string CODIGOEXPORTACION PK
        string SOLICITADOPOR
        string TIPO
        datetime FECHACORTE
        string ESTADO
        string CODIGOARCHIVO FK
        datetime FECHAEXPIRACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTSALUDINTEGRACION {
        string CODIGOSALUDINTEGRACION PK
        string INTEGRACION
        string ESTADO
        datetime FECHAVERIFICACION
        decimal LATENCIAMS
        string DETALLE
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTINTERACCIONIA {
        string CODIGOINTERACCIONIA PK
        string CODIGOUSUARIO FK
        string HUELLAPREGUNTA
        string RESULTADO
        string VERSIONMODELO
        datetime FECHACREACION
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
    SSBKPTARCHIVO {
        string CODIGOARCHIVO PK
        string CLAVEALMACENAMIENTO
        string NOMBREORIGINAL
        string TIPOCONTENIDO
        decimal TAMANOENBYTES
        string SHA256
        string ESTADOANALISISANTIVIRUS
        string CARGADOPOR
        datetime FECHACARGA
        string USUARIOREGISTRO
        datetime FECHAREGISTRO
        string USUARIOMODIFICACION
        datetime FECHAMODIFICACION
        integer REVISION
    }
```

## Observaciones que afectan el ERD

1. La propuesta enumera cerca de 95 tablas de forma orientativa; sus secciones detalladas y el resumen Java no presentan exactamente el mismo inventario. Por eso este ERD cubre las entidades identificables, pero no se puede afirmar todavía cuántas tablas faltan: hay que reconciliar el conteo por módulo y entidad contra el documento fuente.
2. `SSBKPTNOTAACTIVIDAD` traduce la entidad `ActivityNote` mencionada en el resumen Java, aunque no tiene definición de columnas en las tablas detalladas; completar su propósito y campos antes de implementar.
3. Las tablas de cliente y algunas tablas de soporte aparecen como referencias externas o auxiliares; el maestro de clientes sigue perteneciendo al WS de CF y no se propone CRUD local.
4. El ERD refleja propuestas del compañero, no las convierte en requerimientos de la reunión o del Markdown. En particular, la obligatoriedad de variante, exclusividad temporal, rangos inclusivos, estructura de precios, reglas de roles y capacidad por periodo requieren validación.
5. Las columnas de auditoría reflejan el estándar mostrado por CF: `USUARIOREGISTRO`, `FECHAREGISTRO`, `USUARIOMODIFICACION` y `FECHAMODIFICACION` en cada tabla. En tablas inmutables, los campos de modificación se mantienen sin cambios tras su creación. Los tipos, obligatoriedad y fuente del usuario (por ejemplo, identidad Keycloak) deben confirmarse con CF. El control `REVISION` se incorpora a las entidades mutables, como pide el modelo funcional; eventos/versiones append-only no se editan. Los demás atributos son los identificados en la propuesta del compañero; todavía no constituyen un diccionario de datos aprobado.

## Contraste funcional del modelo, módulo por módulo

| Módulo | Contraste con reunión y especificaciones | Estado para el ERD |
|---|---|---|
| Acceso | Keycloak como identidad y autorización por capacidad/alcance coinciden con el Markdown. La forma de combinar roles y alcances está marcada P-06. | Conservar tablas como propuesta; validar concesión × alcance y atributos de usuario con CF. |
| Organización | País → compañía → sucursal → formato → local y los contextos local/emplazamiento/plataforma coinciden con la estructura descrita. | Añadir/definir los datos de emplazamiento; `org_location` no debe darse por suficiente para todos los contextos. |
| Inventario | Canal → medio → variante → activo y activos por cara vendible aparecen en la reunión. La especificación posterior dice que la variante es obligatoria para el activo, pero la reunión describe una pantalla LCD sin variante comercial (32:02–32:20). | Conflicto de fuentes: el diagrama usa provisionalmente la regla posterior del Markdown. CF debe definir cómo se registra el ejemplo LCD antes de congelar la cardinalidad. |
| Capacidad y periodos | La revista tiene ediciones mensuales y cupos/fracciones; la reunión reconoce excepciones por resolver (32:47–36:01). | `periodo` + `capacidad` es propuesta plausible, pero unidad, fracción y disponibilidad deben validarse antes de fijar restricciones. P-07 deja límites temporales pendientes. |
| Tarifas y paquetes | El Markdown contempla precios, paquetes, descuentos y comisión de Partner; la reunión no cierra reglas de cálculo. | Mantener como propuesta. Precedencia, redondeo, impuestos, alcance y regla de solapamiento son pendientes (P-04/ADR). |
| Comercial | Cliente maestro por WS CF, participantes, clasificación por ítem y versiones económicas coinciden con el Markdown. | Conservar con trazabilidad; validar el catálogo de clasificación P-03 y la estructura de cotizaciones/versiones. |
| Reserva | La reserva consume inventario solo al confirmar; está expresado en reunión y Markdown. | Alineado en concepto. La exclusividad, aislamiento/bloqueos, rangos y cambios/cancelaciones necesitan ADR/validación (P-07, P-09, ADR-04). |
| Documentos | El Markdown propone metadatos en PostgreSQL y binarios privados; proveedor pendiente. | Entidades plausibles; proveedor, antivirus, límites y retención pendientes. |
| Operación | Confirmar crea un plan; el Markdown define plan, revisiones, frentes, tareas y evidencias. | Propuesta consistente con DEV-11/12; transiciones y compuertas siguen pendientes de matriz P-08. |
| Finanzas | Facturación y pago son independientes; las referencias no se infieren por adjuntar una factura. | Alineado con el Markdown. Confirmar quién puede modificar y los tipos de reverso/nota de crédito. |
| Notificaciones | Aparecen en el backlog y en el diseño técnico, pero canales y eventos concretos dependen de contratos CF. | Conservar como propuesta; no expandir destinatarios/eventos sin reglas aprobadas. |
| Auditoría y sistema | Actividad colaborativa separada de auditoría técnica coincide con el Markdown; el estándar CF exige usuario y fechas de registro/modificación. | Aplicar los cuatro campos comunes en todas las tablas; `FECHAAUDITORIA` registra el instante del evento. Tablas históricas no se actualizan. |
| Reportes e IA | El Markdown deja fórmulas y datos de IA por validar; el audio de búsqueda inteligente queda interrumpido y deja planimetría integrada fuera de la fase (38:38–40:29). | Vistas/reportes, interacción IA e integraciones son propuestas, no reglas de negocio cerradas. No modelar integración con Habituvi como alcance inicial. |

### Requisitos del proyecto que afectan el modelo y no deben perderse

- **Estado en tres ejes:** comercial, operativo y condición de facturación son independientes. La propuesta ya los separa entre campaña, plan operativo y referencias financieras; conservar esa separación y no inferir uno a partir de otro.
- **Clasificación:** es por ítem y por cada componente de paquete, no permanente en cliente/campaña/activo. `SSBKPTITEMCAMPANIA` ya lleva la clasificación y la fotografía versionada debe conservarla también para cada componente.
- **Unidades y cantidades:** cada cantidad debe conservar su unidad y precisión; la unidad indivisible no admite fracciones. No basta con guardar `CANTIDAD` sin `CODIGOUNIDAD`.
- **Disponibilidad híbrida:** medios pueden combinar activos identificables con capacidad por periodo. Los bloqueos deben aplicarse al recurso adecuado y una reserva no puede consumir dos veces el mismo recurso incluido individualmente y en paquete.
- **Operación v1:** plan único por campaña, con revisiones, componentes, frentes, tareas, asignaciones, dependencias, checklist, evidencia, incidencias, retiro y cierre. La tabla no sustituye matriz pendiente de transiciones P-08.
- **Finanzas:** varias referencias, facturación/pago parciales, anulaciones, sustituciones y notas de crédito. Se añadió `TIPOMOVIMIENTO` como campo candidato a `SSBKPTREFERENCIAFINANCIERA`; confirmar captura de pagos e importes, P-14.
- **Notificaciones:** la aplicación es el canal base; correo/Flux dependen del evento. La notificación manual debe guardar emisor, destinatario, mensaje y entregas; se añadieron `USUARIOEMISOR` y `MENSAJE` como campos candidatos.
- **Reportes:** las métricas provienen de consultas/vistas; solo la solicitud/archivo de exportación requiere persistencia. No agregar tablas de hechos analíticos antes de validar fórmulas P-13.
- **Asistencia IA:** no necesita acceso directo al modelo relacional. `SSBKPTINTERACCIONIA` puede guardar filtros interpretados y resultado con minimización; proveedor, retención e histórico siguen pendientes P-16.
- **Fuera de fase:** portal externo, integración financiera productiva, rutas, proveedores avanzados, predicción, asignación aprendida y simulación de dotación no generan entidades iniciales; APIs pueden quedar preparadas sin modelar esas funciones ahora.

## Diferencias de inventario que impiden llamar “completo” al conteo

El detalle tabular de la propuesta permite identificar 90 nombres de tablas. Su resumen, en cambio, indica “~95” y presenta subtotales por módulo que suman 96 (5 + 10 + 17 + 7 + 17 + 6 + 3 + 18 + 1 + 5 + 4 + 3). Además, algunos nombres del resumen Java no tienen definición tabular completa. Por tanto, **90 es lo representado en este borrador, no una aprobación de que el inventario esté completo**. Antes de cerrar el ERD hay que conciliar una lista maestra con una fila por entidad y decidir qué tablas pertenecen realmente a la primera entrega.

| Módulo | Filas de tabla con nombre en el detalle | Subtotal del resumen | Diferencia |
|---|---:|---:|---:|
| Acceso | 6 | 5 | +1 |
| Organización | 9 | 10 | −1 |
| Inventario | 16 | 17 | −1 |
| Tarifas | 7 | 7 | 0 |
| Comercial | 15 | 17 | −2 |
| Reservas | 6 | 6 | 0 |
| Documentos | 3 | 3 | 0 |
| Operación | 15 | 18 | −3 |
| Finanzas | 1 | 1 | 0 |
| Notificaciones | 5 | 5 | 0 |
| Auditoría/transversal | 4 | 4 | 0 |
| Reportes/integración | 3 | 3 | 0 |
| **Total** | **90** | **96** | **−6** |

La propuesta no identifica por nombre las seis diferencias netas. No agregué tablas para llenar ese conteo; hacerlo sería inventar el modelo.

## Reglas físicas que no deben aprobarse todavía

- No cerrar la obligatoriedad de variante en activo hasta modelar el ejemplo de pantalla sin variante.
- No fijar intervalos inclusivos ni zona horaria como regla final: P-07 está pendiente en las especificaciones.
- No usar un `CHECK` ordinario para validar sumas o reglas que comparan varias filas; PostgreSQL no garantiza esa clase de condición con `CHECK`.
- Revisar referencias polimórficas (`scope_ref_id`) y restricciones de exclusión donde los ámbitos sean nulos; el diagrama no prueba por sí solo integridad ni ausencia de solapamientos.
- No tratar las tablas de IA, planimetría, métricas ni notificaciones como requisitos confirmados por la reunión si solo aparecen como propuesta técnica o backlog.











