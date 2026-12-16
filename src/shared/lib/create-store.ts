type Listener = () => void;

export const createStore = <T extends object>(initialState: T) => {
  const listeners = new Set<Listener>();
  let state = initialState;

  return {
    get: () => state,
    set: (getPatch: (state: T) => Partial<T>) => {
      state = { ...state, ...getPatch(state) };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: Listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
};
