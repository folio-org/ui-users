import { useMemo } from 'react';
import {
  FormattedMessage,
  injectIntl,
} from 'react-intl';
import PropTypes from 'prop-types';
import { Field, useField } from 'react-final-form';
import isEqual from 'lodash/isEqual';

import {
  Select,
  TextField,
  Row,
  Col,
  Accordion,
  Headline,
  MultiSelection,
} from '@folio/stripes/components';
import { AddressEditList } from '@folio/stripes/smart-components';

import EditCustomFieldsSection from '../EditCustomFieldsSection';
import { toAddressTypeOptions } from '../../data/converters/address_type';
import getContactTypes from '../../data/static/contactTypes';
import { preferredEmailCommunicationOptions } from './constants';
import { CUSTOM_FIELDS_SECTION } from '../../../constants';

const EditContactInfo = ({
  expanded,
  onToggle,
  accordionId,
  addressTypes,
  intl,
  disabled,
  isCreateMode = false,
}) => {
  const contactTypes = useMemo(() => getContactTypes(intl), [intl]);
  const selectedPreferredContactTypes = useField('personal.preferredContactTypeIds', { subscription: { value: true } }).input.value;
  const isMobileContactTypePreferred = Array.isArray(selectedPreferredContactTypes) && selectedPreferredContactTypes.some(t => t.name === 'sms');

  const addressFields = {
    addressType: {
      component: Select,
      props: {
        dataOptions: toAddressTypeOptions(addressTypes),
        fullWidth: true,
        autoFocus: true,
        placeholder: intl.formatMessage({ id: 'ui-users.contact.selectAddressType' }),
      },
    },
  };

  const prefEmailCommFilterOptions = (filterText, list) => {
    // escape special characters in filter text, so they won't be interpreted by RegExp
    const escapedFilterText = filterText?.replace(/[#-.]|[[-^]|[?|{}]/g, '\\$&');

    const filterRegExp = new RegExp(`^${escapedFilterText}`, 'i');
    const renderedItems = filterText ? list.filter(item => item.value?.search(filterRegExp) !== -1) : list;
    const exactMatch = filterText ? (renderedItems.filter(item => item.value === filterText).length === 1) : false;
    return { renderedItems, exactMatch };
  };

  return (
    <Accordion
      open={expanded}
      id={accordionId}
      onToggle={onToggle}
      label={<Headline size="large" tag="h3"><FormattedMessage id="ui-users.contact.contactInfo" /></Headline>}
    >
      <Row>
        <Col xs={12} md={3}>
          <Field
            label={<FormattedMessage id="ui-users.contact.email" />}
            name="personal.email"
            id="adduser_email"
            component={TextField}
            required
            fullWidth
            disabled={disabled}
          />
        </Col>
        <Col xs={12} md={3}>
          <Field
            label={<FormattedMessage id="ui-users.contact.phone" />}
            name="personal.phone"
            id="adduser_phone"
            component={TextField}
            fullWidth
            disabled={disabled}
          />
        </Col>
        <Col xs={12} md={3}>
          <Field
            label={<FormattedMessage id="ui-users.contact.mobilePhone" />}
            name="personal.mobilePhone"
            id="adduser_mobilePhone"
            component={TextField}
            fullWidth
            required={isMobileContactTypePreferred}
            disabled={disabled}
          />
        </Col>
        <Col xs={12} md={3}>
          <Field
            label={<FormattedMessage id="ui-users.contact.preferredContact" />}
            name="personal.preferredContactTypeIds"
            id="adduser_preferredcontact"
            component={MultiSelection}
            fullWidth
            aria-required="true"
            required
            disabled={disabled}
            dataOptions={contactTypes}
            defaultValue={[contactTypes.find(t => t.name === 'email')]}
          />
        </Col>
      </Row>
      <Row>
        <Col xs={12} md={3}>
          <Field
            component={MultiSelection}
            label={<FormattedMessage id="ui-users.contact.preferredEmailCommunication" />}
            id="adduserPreferredEmailCommunication"
            name="preferredEmailCommunication"
            dataOptions={preferredEmailCommunicationOptions}
            fullWidth
            disabled={disabled}
            filter={prefEmailCommFilterOptions}
            itemToString={(option) => option?.value ?? ''}
            isEqual={isEqual}
          />
        </Col>
        <EditCustomFieldsSection
          accordionId={accordionId}
          sectionId={CUSTOM_FIELDS_SECTION.CONTACT_INFO}
          isCreateMode={isCreateMode}
        />
      </Row>
      <br />
      <AddressEditList
        name="personal.addresses"
        fieldComponents={addressFields}
        canDelete
        formType="final-form"
        disabled={disabled}
      />
    </Accordion>
  );
};

EditContactInfo.propTypes = {
  expanded: PropTypes.bool,
  onToggle: PropTypes.func,
  accordionId: PropTypes.string.isRequired,
  addressTypes: PropTypes.arrayOf(PropTypes.object),
  intl: PropTypes.object.isRequired,
  disabled: PropTypes.bool,
  isCreateMode: PropTypes.bool,
};

export default injectIntl(EditContactInfo);
