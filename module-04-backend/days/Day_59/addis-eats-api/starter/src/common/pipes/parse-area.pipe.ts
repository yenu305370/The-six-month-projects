import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';
import type { Area } from '../../orders/order.types.js';

const areas: Record<string, Area> = {
  bole: 'Bole',
  kirkos: 'Kirkos',
  yeka: 'Yeka',
  arada: 'Arada',
};

@Injectable()
export class ParseAreaPipe implements PipeTransform<unknown, Area> {
  transform(value: unknown): Area {
    if (typeof value !== 'string') {
      throw new BadRequestException(
        'area must be one of Bole, Kirkos, Yeka, or Arada',
      );
    }

    const area = areas[value.toLocaleLowerCase()];
    if (!area) {
      throw new BadRequestException(
        'area must be one of Bole, Kirkos, Yeka, or Arada',
      );
    }

    return area;
  }
}
