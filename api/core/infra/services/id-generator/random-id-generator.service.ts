import { randomUUID } from 'node:crypto';
import { IIdGeneratorService } from '@domain/_services/id-generator/id-generator.service';

export class RandomIdGeneratorService implements IIdGeneratorService {
    generate(): string {
        return randomUUID();
    }
}
