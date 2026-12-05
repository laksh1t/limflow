const createMockReq = (overrides = {}) => ({
  headers: {},
  params: {},
  body: {},
  query: {},
  user: undefined,
  ...overrides,
});

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const createMockNext = () => jest.fn();

module.exports = {
  createMockReq,
  createMockRes,
  createMockNext,
};
