const navigateTo = jest.fn();
(globalThis as any).defineNuxtRouteMiddleware = (fn: any) => fn;
(globalThis as any).navigateTo = navigateTo;

const guard = require('../../middleware/auth').default;

describe('auth middleware', () => {
  beforeEach(() => {
    navigateTo.mockClear();
    localStorage.clear();
  });

  it('redirects to /login when there is no token', () => {
    guard();
    expect(navigateTo).toHaveBeenCalledWith('/login');
  });

  it('lets the user in when there is a token', () => {
    localStorage.setItem('msu_lalan_token', 'abc');
    guard();
    expect(navigateTo).not.toHaveBeenCalled();
  });
});