import { useMemo } from 'react';
import { useIntl } from 'react-intl';

import { NoValue } from '@folio/stripes/components';
import { useCustomFieldsQuery } from '@folio/stripes/smart-components';

import useDepartmentsQuery from '../../../../hooks/useDepartmentsQuery';
import usePatronGroups from '../../../../hooks/usePatronGroups';
import getContactTypes from '../../../../components/data/static/contactTypes';
import {
  AUDIT_CHANGE_TYPE,
  CUSTOM_FIELDS_ENTITY_TYPE,
  CUSTOM_FIELD_TYPES,
  LOAN_ANONYMIZATION_PREFERENCE_OPTIONS,
  MODULE_NAME,
} from '../../../../constants';
import { renderDate } from '../../../../utils';

const toBool = value => value === true || value === 'true';
const valueOrNoValue = value => value || <NoValue />;

const buildChangeTypeLabels = formatMessage => ({
  [AUDIT_CHANGE_TYPE.ADDED]: formatMessage({ id: 'ui-users.versionHistory.action.added' }),
  [AUDIT_CHANGE_TYPE.MODIFIED]: formatMessage({ id: 'ui-users.versionHistory.action.edited' }),
  [AUDIT_CHANGE_TYPE.REMOVED]: formatMessage({ id: 'ui-users.versionHistory.action.removed' }),
});

const buildFieldLabelsMap = (formatMessage, customFields) => ({
  username: formatMessage({ id: 'ui-users.information.username' }),
  barcode: formatMessage({ id: 'ui-users.information.barcode' }),
  active: formatMessage({ id: 'ui-users.information.status' }),
  type: formatMessage({ id: 'ui-users.information.userType' }),
  patronGroup: formatMessage({ id: 'ui-users.information.patronGroup' }),
  expirationDate: formatMessage({ id: 'ui-users.expirationDate' }),
  externalSystemId: formatMessage({ id: 'ui-users.extended.externalSystemId' }),
  lastName: formatMessage({ id: 'ui-users.information.lastName' }),
  firstName: formatMessage({ id: 'ui-users.information.firstName' }),
  middleName: formatMessage({ id: 'ui-users.information.middleName' }),
  preferredFirstName: formatMessage({ id: 'ui-users.information.preferredName' }),
  pronouns: formatMessage({ id: 'ui-users.information.pronouns' }),
  email: formatMessage({ id: 'ui-users.contact.email' }),
  phone: formatMessage({ id: 'ui-users.contact.phone' }),
  mobilePhone: formatMessage({ id: 'ui-users.contact.mobilePhone' }),
  preferredEmailCommunication: formatMessage({ id: 'ui-users.contact.preferredEmailCommunication' }),
  dateOfBirth: formatMessage({ id: 'ui-users.extended.birthDate' }),
  preferredContactTypeIds: formatMessage({ id: 'ui-users.contact.preferredContact' }),
  addresses: formatMessage({ id: 'ui-users.contact.addresses' }),
  addressLine1: formatMessage({ id: 'stripes-components.addressLine1' }),
  addressLine2: formatMessage({ id: 'stripes-components.addressLine2' }),
  city: formatMessage({ id: 'stripes-components.city' }),
  region: formatMessage({ id: 'stripes-components.stateProviceOrRegion' }),
  postalCode: formatMessage({ id: 'stripes-components.zipOrPostalCode' }),
  countryId: formatMessage({ id: 'stripes-components.country' }),
  addressTypeId: formatMessage({ id: 'stripes-components.addressType' }),
  primaryAddress: formatMessage({ id: 'stripes-components.primaryAddress' }),
  enrollmentDate: formatMessage({ id: 'ui-users.extended.dateEnrolled' }),
  departments: formatMessage({ id: 'ui-users.versionHistory.field.departments' }),
  profilePictureLink: formatMessage({ id: 'ui-users.information.profilePicture' }),
  tags: formatMessage({ id: 'ui-users.versionHistory.field.tags' }),
  proxyFor: formatMessage({ id: 'ui-users.versionHistory.field.proxyFor' }),
  loanAnonymizationPreference: formatMessage({ id: 'ui-users.extended.loanAnonymizationPreference' }),
  ...Object.fromEntries((customFields || []).map(cf => [cf.refId, cf.name])),
});

const buildCustomFieldFormatters = (customFields, formatMessage) => {
  if (!customFields?.length) return {};

  return customFields.reduce((acc, cf) => {
    const optionValues = cf.selectField?.options?.values;

    if (optionValues) {
      const optionsMap = Object.fromEntries(optionValues.map(opt => [opt.id, opt.value]));

      acc[cf.refId] = value => {
        if (!value) return <NoValue />;
        return optionsMap[value] || value;
      };
    } else if (cf.type === CUSTOM_FIELD_TYPES.SINGLE_CHECKBOX) {
      acc[cf.refId] = value => {
        if (value == null) return <NoValue />;
        return toBool(value)
          ? formatMessage({ id: 'ui-users.yes' })
          : formatMessage({ id: 'ui-users.no' });
      };
    } else if (cf.type === CUSTOM_FIELD_TYPES.DATE_PICKER) {
      acc[cf.refId] = renderDate;
    }

    return acc;
  }, {});
};

const useUserVersionHistoryFormatters = () => {
  const { formatList, formatMessage } = useIntl();

  const { patronGroups } = usePatronGroups();
  const { departments } = useDepartmentsQuery();

  const { customFields } = useCustomFieldsQuery({
    moduleName: MODULE_NAME,
    entityType: CUSTOM_FIELDS_ENTITY_TYPE,
  });

  const actionsMap = useMemo(() => buildChangeTypeLabels(formatMessage), [formatMessage]);

  const patronGroupsMap = useMemo(
    () => Object.fromEntries(patronGroups.map(group => [group.id, group.group])),
    [patronGroups],
  );

  const departmentsMap = useMemo(
    () => Object.fromEntries(departments.map(dept => [dept.id, dept.name])),
    [departments],
  );

  const contactTypesMap = useMemo(
    () => Object.fromEntries(getContactTypes({ formatMessage }).map(type => [type.value, type.label])),
    [formatMessage],
  );

  const loanAnonymizationPreferencesMap = useMemo(
    () => Object.fromEntries(LOAN_ANONYMIZATION_PREFERENCE_OPTIONS.map(({ value, labelId }) => [value, formatMessage({ id: labelId })])),
    [formatMessage],
  );

  const fieldLabelsMap = useMemo(
    () => buildFieldLabelsMap(formatMessage, customFields),
    [formatMessage, customFields],
  );

  const customFieldFormatters = useMemo(
    () => buildCustomFieldFormatters(customFields, formatMessage),
    [customFields, formatMessage],
  );

  const fieldFormatter = useMemo(() => ({
    active: value => (toBool(value)
      ? formatMessage({ id: 'ui-users.active' })
      : formatMessage({ id: 'ui-users.inactive' })),
    patronGroup: value => patronGroupsMap[value] || value,
    preferredContactTypeIds: value => formatList([value ?? []].flat().map(v => contactTypesMap[v] ?? v)),
    expirationDate: renderDate,
    dateOfBirth: renderDate,
    enrollmentDate: renderDate,
    departments: value => departmentsMap[value] || value,
    type: valueOrNoValue,
    pronouns: valueOrNoValue,
    profilePictureLink: valueOrNoValue,
    proxyFor: valueOrNoValue,
    loanAnonymizationPreference: value => (value ? loanAnonymizationPreferencesMap[value] ?? value : <NoValue />),
    ...customFieldFormatters,
  }), [formatList, formatMessage, patronGroupsMap, contactTypesMap, departmentsMap, loanAnonymizationPreferencesMap, customFieldFormatters]);

  const itemFormatter = useMemo(
    () => ({ name, value }) => {
      if (value == null || value === '') return null;

      const label = fieldLabelsMap[name] || name;
      const displayValue = typeof value === 'boolean'
        ? formatMessage({ id: value ? 'ui-users.yes' : 'ui-users.no' })
        : value;

      return <li key={name}>{`${label}: ${displayValue}`}</li>;
    },
    [fieldLabelsMap, formatMessage],
  );

  return {
    actionsMap,
    fieldLabelsMap,
    fieldFormatter,
    itemFormatter,
  };
};

export default useUserVersionHistoryFormatters;
