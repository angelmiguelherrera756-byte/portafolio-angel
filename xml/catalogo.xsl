<?xml version="1.0" encoding="UTF-8"?>
<!-- Transforma datos.xml en el catálogo visible en catalog.html -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/catalogo">
    <div>
      <p class="nota">
        Catálogo de <xsl:value-of select="@propietario"/> —
        <strong><xsl:value-of select="count(item)"/></strong> registros cargados desde <code>datos.xml</code>.
      </p>

      <!-- Tarjetas -->
      <div class="catalogo" id="lista-catalogo">
        <xsl:apply-templates select="item"/>
      </div>

      <!-- Tabla resumen accesible -->
      <h3 id="titulo-resumen" style="margin-top:2rem;">Resumen en tabla</h3>
      <div class="tabla-responsive">
        <table aria-labelledby="titulo-resumen">
          <caption>Habilidades ordenadas por nivel de dominio (de mayor a menor)</caption>
          <thead>
            <tr>
              <th scope="col">Habilidad</th>
              <th scope="col">Categoría</th>
              <th scope="col">Nivel (%)</th>
              <th scope="col">Años</th>
            </tr>
          </thead>
          <tbody>
            <xsl:for-each select="item">
              <xsl:sort select="nivel" data-type="number" order="descending"/>
              <tr>
                <th scope="row"><xsl:value-of select="nombre"/></th>
                <td><xsl:value-of select="categoria"/></td>
                <td><xsl:value-of select="nivel"/>%</td>
                <td><xsl:value-of select="anios"/></td>
              </tr>
            </xsl:for-each>
          </tbody>
        </table>
      </div>
    </div>
  </xsl:template>

  <xsl:template match="item">
    <article class="item" data-categoria="{categoria}">
      <span class="categoria"><xsl:value-of select="categoria"/></span>
      <h3><xsl:value-of select="nombre"/></h3>
      <p><xsl:value-of select="descripcion"/></p>
      <div class="barra" role="progressbar" aria-label="Nivel de {nombre}"
           aria-valuenow="{nivel}" aria-valuemin="0" aria-valuemax="100">
        <div class="barra__relleno" style="width:{nivel}%"></div>
      </div>
      <p class="nota">Nivel: <xsl:value-of select="nivel"/>% · <xsl:value-of select="anios"/> año(s) de experiencia</p>
      <p class="herramientas"><strong>Herramientas:</strong> <xsl:value-of select="herramientas"/></p>
    </article>
  </xsl:template>

</xsl:stylesheet>
