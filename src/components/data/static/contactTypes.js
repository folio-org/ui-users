export const contactTypeIds = {
  email: '002',
  mail: '001',
  sms: '003',
};

// Labels are plain translated strings (not React elements) so they can be
// filtered by MultiSelection and used as string keys.
const getContactTypes = (intl) => [
  { value: contactTypeIds.email, name: 'email', label: intl.formatMessage({ id: 'ui-users.data.contactTypes.email' }) },
  { value: contactTypeIds.mail, name: 'mail', label: intl.formatMessage({ id: 'ui-users.data.contactTypes.mail' }) },
  { value: contactTypeIds.sms, name: 'sms', label: intl.formatMessage({ id: 'ui-users.data.contactTypes.textMessage' }) },
];

export default getContactTypes;
