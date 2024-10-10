export class WorkerPerfermance {
    timing?: {
        start: number;
        end?: number;
    }

    constructor() {

    }

    startTiming(): void {
        this.timing = { start: Date.now() };
    }

    stopTiming(): void {
        if (this.timing) this.timing.end = Date.now();
    }

    endTiming(): void {
        if (this.timing) this.timing.end = Date.now();
    }

    getTimingPerfermance(): number {
        if (this.timing && this.timing.end) return this.timing.end - this.timing.start;
        else return 0;
    }
}