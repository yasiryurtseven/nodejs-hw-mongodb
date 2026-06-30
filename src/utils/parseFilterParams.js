const parseContactType = (type) => {
  const isString = typeof type === 'string';

  if (!isString) return undefined;

  const allowedTypes = ['home', 'work', 'personal'];
  if (allowedTypes.includes(type)) return type;

  return undefined;
};

const parseBoolean = (value) => {
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;

  return undefined;
};

export const parseFilterParams = (query) => {
  const { type, isFavourite } = query;

  const parsedType = parseContactType(type);
  const parsedIsFavourite = parseBoolean(isFavourite);

  return {
    type: parsedType,
    isFavourite: parsedIsFavourite,
  };
};
