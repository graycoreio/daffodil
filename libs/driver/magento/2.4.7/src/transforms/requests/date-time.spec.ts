import { magentoDateTimeRequestTransform } from './date-time';

describe('@daffodil/driver/magento | magentoDateTimeRequestTransform', () => {
  it('should add a midnight time to a date', () => {
    expect(magentoDateTimeRequestTransform('2026-12-24')).toEqual('2026-12-24 00:00:00');
  });

  it('should add seconds to a date and time without them', () => {
    expect(magentoDateTimeRequestTransform('2026-12-24T10:30')).toEqual('2026-12-24 10:30:00');
  });

  it('should keep the seconds of a date and time', () => {
    expect(magentoDateTimeRequestTransform('2026-12-24T10:30:15')).toEqual('2026-12-24 10:30:15');
  });

  it('should drop fractional seconds and the time zone', () => {
    expect(magentoDateTimeRequestTransform('2026-12-24T10:30:15.123Z')).toEqual('2026-12-24 10:30:15');
  });

  it('should return other values unchanged', () => {
    expect(magentoDateTimeRequestTransform('10:30')).toEqual('10:30');
  });
});
