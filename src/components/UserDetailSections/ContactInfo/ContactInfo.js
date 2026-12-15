import _ from 'lodash';
import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { FormattedList, FormattedMessage, useIntl } from 'react-intl';
import { Row, Col, Accordion, KeyValue, Headline, NoValue } from '@folio/stripes/components';

import UserAddresses from '../../UserAddresses';
import getContactTypes from '../../data/static/contactTypes';
import { CUSTOM_FIELDS_SECTION } from '../../../constants';
import ViewCustomFieldsSection from '../ViewCustomFieldsSection';

const ContactInfo = ({
  expanded,
  onToggle,
  accordionId,
  user,
  addressTypes,
  addresses,
  customFields,
}) => {
  const intl = useIntl();
  const contactTypes = useMemo(() => getContactTypes(intl), [intl]);
  const preferredContactIds = _.get(user, ['personal', 'preferredContactTypeIds'], null) ?? [
    _.get(user, ['personal', 'preferredContactTypeId'], ''),
  ];
  const preferredContacts = preferredContactIds
    .map((value) => contactTypes.find((g) => g.value === value))
    .filter(Boolean)
    .map((type) => type.label);
  const preferredEmailCommunication = _.get(user, ['preferredEmailCommunication']);

  return (
    <Accordion
      open={expanded}
      id={accordionId}
      onToggle={onToggle}
      label={
        <Headline size="large" tag="h3">
          <FormattedMessage id="ui-users.contact.contactInfo" />
        </Headline>
      }
    >
      <Row>
        <Col xs={3}>
          <KeyValue
            label={<FormattedMessage id="ui-users.contact.email" />}
            value={_.get(user, ['personal', 'email'], '')}
          />
        </Col>
        <Col xs={3}>
          <KeyValue
            label={<FormattedMessage id="ui-users.contact.phone" />}
            value={_.get(user, ['personal', 'phone'], '')}
          />
        </Col>
        <Col xs={3}>
          <KeyValue
            label={<FormattedMessage id="ui-users.contact.mobilePhone" />}
            value={_.get(user, ['personal', 'mobilePhone'], '')}
          />
        </Col>
        <Col xs={3}>
          <KeyValue
            label={<FormattedMessage id="ui-users.contact.preferredContact" />}
            value={
              preferredContacts.length ? <FormattedList value={preferredContacts} /> : <NoValue />
            }
          />
        </Col>
      </Row>
      <Row>
        <Col xs={6}>
          <KeyValue
            label={<FormattedMessage id="ui-users.contact.preferredEmailCommunication" />}
            value={
              preferredEmailCommunication.length ? (
                <FormattedList value={preferredEmailCommunication} />
              ) : (
                <NoValue />
              )
            }
          />
        </Col>
        <ViewCustomFieldsSection
          customFields={customFields}
          sectionId={CUSTOM_FIELDS_SECTION.CONTACT_INFO}
        />
      </Row>
      <Row>
        <Col xs={12}>
          <UserAddresses addressTypes={addressTypes} addresses={addresses} />
        </Col>
      </Row>
      <br />
    </Accordion>
  );
};

ContactInfo.propTypes = {
  customFields: PropTypes.object.isRequired,
  expanded: PropTypes.bool,
  onToggle: PropTypes.func,
  accordionId: PropTypes.string.isRequired,
  user: PropTypes.object,
  addressTypes: PropTypes.arrayOf(PropTypes.object),
  addresses: PropTypes.arrayOf(PropTypes.object),
};

export default ContactInfo;
