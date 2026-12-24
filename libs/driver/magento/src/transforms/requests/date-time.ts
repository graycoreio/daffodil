/**
 * Converts an ISO-8601 date (`YYYY-MM-DD`) or date and time (`YYYY-MM-DDTHH:mm`, optionally with seconds)
 * into Magento's datetime format, `Y-m-d H:i:s`. Dates get a time of midnight.
 * Time zone offsets are dropped, not converted. Values in any other format are returned unchanged.
 */
export function magentoDateTimeRequestTransform(value: string): string {
  // TODO: replace the body with `Temporal.PlainDateTime.from(value).toString({ smallestUnit: 'second' }).replace('T', ' ')`
  // once Temporal is available in every supported browser and the minimum Node version is 26.
  const date = value.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (date) {
    return `${date[1]} 00:00:00`;
  }

  const dateTime = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(:\d{2})?/);
  if (dateTime) {
    return `${dateTime[1]} ${dateTime[2]}${dateTime[3] ?? ':00'}`;
  }

  return value;
}
