import {
  DRIVER_SUPPORT_OUTPUT_PATH,
  DriverSupportProcessor,
} from './driver-support';

describe('DriverSupportProcessor', () => {
  const matrix = {
    platforms: [{ id: 'magento', label: 'Magento', selected: true }],
    areas: [{ label: 'Cart', packages: [{ name: '@daffodil/cart', path: '/docs/packages/cart', platforms: ['magento']}]}],
  };

  it('should add a doc with the matrix that is written to its own file', () => {
    const processor = new DriverSupportProcessor(() => matrix);
    const docs = processor.$process([{ docType: 'guide' }]);
    const doc = docs[1];

    expect(docs.length).toEqual(2);
    expect(doc.outputPath).toEqual(DRIVER_SUPPORT_OUTPUT_PATH);
    expect(doc.serializer(doc)).toEqual({ title: 'Driver support', ...matrix });
  });
});
