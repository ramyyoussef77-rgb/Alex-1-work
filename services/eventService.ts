
import { PredictedEventsResponse } from '../types';
import { BaseApiService } from './apiService';

const ENDPOINT = '/webhook/predictive-events';

export class EventService extends BaseApiService {
  async getPredictedEvents(): Promise<PredictedEventsResponse> {
    const result = await this.makeApiCall(ENDPOINT, null, 'GET');
    if (result.data && result.data.validated_events) {
        return result.data;
    }
    return result;
  }
}
