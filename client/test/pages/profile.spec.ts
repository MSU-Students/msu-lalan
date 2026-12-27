import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';

(globalThis as any).definePageMeta = jest.fn();
(globalThis as any).useRuntimeConfig = () => ({ public: { apiBaseUrl: 'http://api.test' } });

import Profile from '../../pages/profile.vue';

const juan = {
  firstName: 'Juan',
  lastName: 'Dela Cruz',
  email: 'juan@example.com',
  role: 'GUEST',
  avatarUrl: '',
};

function okResponse() {
  return { ok: true, json: async () => ({ data: juan }) };
}

function show() {
  const pinia = createPinia();
  setActivePinia(pinia);
  return mount(Profile, { global: { plugins: [pinia] } });
}

describe('profile page', () => {
  beforeEach(() => {
    localStorage.setItem('msu_lalan_token', 'abc');
  });

  it('shows the profile after loading', async () => {
    (globalThis as any).fetch = jest.fn().mockResolvedValue(okResponse());
    const wrapper = show();
    await flushPromises();
    expect(wrapper.text()).toContain('Juan Dela Cruz');
    expect(wrapper.text()).toContain('juan@example.com');
    expect(wrapper.text()).toContain('JD');
  });

  it('shows a loading message while waiting', () => {
    (globalThis as any).fetch = jest.fn().mockReturnValue(new Promise(() => {}));
    const wrapper = show();
    expect(wrapper.text()).toContain('Loading your profile...');
  });

  it('shows an error and a Retry button that tries again', async () => {
    (globalThis as any).fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce(okResponse());
    const wrapper = show();
    await flushPromises();
    expect(wrapper.text()).toContain('We could not load your profile');

    await wrapper.find('button').trigger('click');
    await flushPromises();
    expect((globalThis as any).fetch).toHaveBeenCalledTimes(2);
    expect(wrapper.text()).toContain('Juan Dela Cruz');
  });
});