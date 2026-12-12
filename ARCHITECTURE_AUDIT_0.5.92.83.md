# Architecture note · 0.5.92.83

The change stays within the existing Healthspan presentation and mobile companion. It reads the already-derived latest dates from the shared Healthspan model and the existing local import timestamp. It adds no competing health aggregation, background job, network request, storage field, or Worker endpoint.

The mobile card displays Metabolic Capacity only when the snapshot itself is fresh and the capacity measurement is no more than one day old. The displayed label carries the measurement date.
