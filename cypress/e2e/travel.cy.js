function selectDestination(name) {
  cy.contains('article', name).contains('a', 'Ver vuelos y hoteles').click();
}
function mockGraphqlFailure() {
  cy.window().its('msw').should('exist').then(({ worker, http, HttpResponse }) => {
    worker.use(http.post('*/graphql', () => HttpResponse.json({}, { status: 503 }), { once: true }));
  });
}
describe('Planificación de viajes con REST y GraphQL', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('article', 'Buenos Aires').should('be.visible');
  });
  it('presenta destinos obtenidos por REST con países y actividades', () => {
    cy.contains('h1', 'Elige tu próximo destino.').should('be.visible');
    cy.get('article.destination-card').should('have.length', 4);
    cy.contains('article', 'Buenos Aires').within(() => {
      cy.contains('Argentina').should('be.visible');
      cy.contains('Recorrer San Telmo').should('be.visible');
      cy.contains('a', 'Ver vuelos y hoteles').should('have.attr', 'href', '#/destinos/buenos-aires');
    });
    cy.contains('article', 'Lima').should('contain.text', 'Perú');
  });
  it('consulta vuelos y hoteles por GraphQL al seleccionar un destino', () => {
    selectDestination('Buenos Aires');
    cy.location('hash').should('eq', '#/destinos/buenos-aires');
    cy.contains('h1', 'Buenos Aires').should('be.visible');
    cy.contains('[role="status"]', 'Cargando información del viaje').should('be.visible');
    cy.get('section[aria-labelledby="flights-title"]').within(() => {
      cy.contains('Aerolínea Austral').should('be.visible');
      cy.contains('8 asientos disponibles').should('be.visible');
      cy.contains('Agotado').should('be.visible');
      cy.contains('15 ene 2027').should('be.visible');
      cy.contains('$189.990').should('be.visible');
    });
    cy.get('section[aria-labelledby="hotels-title"]').within(() => {
      cy.contains('Hotel Paseo del Río').should('be.visible');
      cy.contains('Sin habitaciones').should('be.visible');
      cy.contains('$429.950').should('be.visible');
    });
  });
  it('regresa al listado y muestra las opciones del nuevo destino', () => {
    selectDestination('Buenos Aires');
    cy.contains('Hotel Paseo del Río').should('be.visible');
    cy.contains('a', 'Todos los destinos').click();
    selectDestination('Lima');
    cy.location('hash').should('eq', '#/destinos/lima');
    cy.contains('h1', 'Lima').should('be.visible');
    cy.contains('Hotel Costa Serena').should('be.visible');
    cy.contains('Hotel Paseo del Río').should('not.exist');
    cy.contains('Casa Barranco').should('be.visible');
  });
  it('informa un fallo de GraphQL y permite recuperar las opciones al reintentar', () => {
    mockGraphqlFailure();
    selectDestination('Lima');
    cy.get('[role="alert"]').should('contain.text', 'No pudimos consultar los vuelos y hoteles');
    cy.get('section[aria-labelledby="hotels-title"]').should('not.exist');
    cy.contains('button', 'Reintentar').click();
    cy.contains('[role="status"]', 'Cargando información del viaje').should('be.visible');
    cy.contains('Hotel Costa Serena').should('be.visible');
    cy.get('[role="alert"]').should('not.exist');
  });
  it('permite navegar en móvil y conserva los hoteles cuando no hay vuelos', () => {
    cy.viewport(390, 844);
    selectDestination('Puerto Varas');
    cy.contains('h1', 'Puerto Varas').should('be.visible');
    cy.contains('No hay vuelos disponibles').should('be.visible');
    cy.contains('Hostería del Lago').scrollIntoView().should('be.visible');
    cy.document().then(document => {
      expect(document.documentElement.scrollWidth).to.be.at.most(390);
    });
    cy.contains('a', 'Todos los destinos').scrollIntoView().click();
    cy.get('article.destination-card').should('have.length', 4);
  });
  it('muestra un destino inexistente y permite volver al catálogo', () => {
    cy.visit('/#/destinos/no-existe');
    cy.contains('h1', 'Destino no encontrado').should('be.visible');
    cy.contains('a', 'Ver destinos disponibles').click();
    cy.contains('h1', 'Elige tu próximo destino.').should('be.visible');
    cy.get('article.destination-card').should('have.length', 4);
  });
});
