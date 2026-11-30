export interface IIngestionLockService {
    adquirir(): Promise<boolean>;
    liberar(): Promise<void>;
}
