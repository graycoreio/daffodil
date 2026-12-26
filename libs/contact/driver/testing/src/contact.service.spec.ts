import { TestBed } from '@angular/core/testing';
import { TestScheduler } from 'rxjs/testing';

import { DaffTestingContactService } from './contact.service';

describe('@daffodil/contact/driver/testing | DaffTestingContactService', () => {
  let service: DaffTestingContactService;
  let testScheduler: TestScheduler;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffTestingContactService,
      ],
    });
    service = TestBed.inject<DaffTestingContactService>(DaffTestingContactService);
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  it('should be created',() =>{
    expect(service).toBeTruthy();
  });

  describe('when sending', () => {
    it('should return an observable of DaffContactResponse', () => {

      const payload = { email: 'email@email.edu' };
      const expected = { a: { message: 'success' }};

      const send = service.send(payload);

      testScheduler.run((helpers) => {
        const { expectObservable } = helpers;

        expectObservable(send).toBe('----------(a|)', expected);
      });
    });
  });
});
