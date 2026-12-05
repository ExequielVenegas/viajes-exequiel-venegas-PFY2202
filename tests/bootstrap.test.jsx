import { beforeEach, afterEach, describe, test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
const startWorker = jest.fn();
const worker = { start: startWorker };
jest.unstable_mockModule('msw/browser', () => ({ setupWorker: () => worker }));
const { start } = await import('../src/bootstrap');
beforeEach(() => { startWorker.mockReset().mockResolvedValue(undefined); });
afterEach(() => { delete window.Cypress; delete window.msw; });
describe('Inicio de la aplicación', () => {
  test('espera que el servicio mock esté listo antes de mostrar la aplicación', async () => {
    let ready;
    startWorker.mockImplementation(() => new Promise(resolve => { ready = resolve; }));
    const root = { render: jest.fn() };
    const starting = start(root);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(root.render).not.toHaveBeenCalled();
    ready();
    await starting;
    expect(startWorker).toHaveBeenCalledWith(expect.objectContaining({ serviceWorker: { url: 'http://localhost:5173/mockServiceWorker.js' } }));
    expect(root.render).toHaveBeenCalledTimes(1);
    expect(window.msw).toBeUndefined();
  });
  test('muestra un error comprensible si no se puede iniciar el servicio mock', async () => {
    startWorker.mockRejectedValue(new Error('No se pudo registrar el Service Worker'));
    const root = { render: jest.fn() };
    await start(root);
    render(root.render.mock.calls[0][0]);
    expect(screen.getByRole('heading', { name: 'No pudimos abrir el catálogo' })).toBeInTheDocument();
    expect(screen.getByText('Recarga la página para volver a intentar la conexión.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
  test('habilita los controles de MSW para las pruebas de Cypress en desarrollo', async () => {
    window.Cypress = {};
    const root = { render: jest.fn() };
    await start(root);
    expect(window.msw.worker).toBe(worker);
    expect(window.msw.http.post).toEqual(expect.any(Function));
    expect(window.msw.HttpResponse.json).toEqual(expect.any(Function));
    expect(root.render).toHaveBeenCalledTimes(1);
  });
});
