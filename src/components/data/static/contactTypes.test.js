import getContactTypes, { contactTypeIds } from './contactTypes';

const intl = { formatMessage: ({ id }) => id };

describe('contactTypes', () => {
  const contactTypes = getContactTypes(intl);

  test('contains 3 types', () => {
    expect(contactTypes.length).toEqual(3);
  });

  test('contains correct ids', () => {
    const ids = ['002', '001', '003'];

    contactTypes.forEach((contactType, index) => {
      expect(contactType.value).toEqual(ids[index]);
    });
  });

  test('exposes ids by name', () => {
    contactTypes.forEach((contactType) => {
      expect(contactTypeIds[contactType.name]).toEqual(contactType.value);
    });
  });

  test('labels are translated strings', () => {
    expect(contactTypes.map(({ label }) => label)).toEqual([
      'ui-users.data.contactTypes.email',
      'ui-users.data.contactTypes.mail',
      'ui-users.data.contactTypes.textMessage',
    ]);
  });
});
