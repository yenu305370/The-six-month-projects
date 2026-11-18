import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Min } from "class-validator";
import type { Area } from "../index.js";

const DELIVERY_AREAS: readonly Area[] = [
  "Bole",
  "Kirkos",
  "Yeka",
  "Arada",
];

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customer!: string;

  @IsIn(DELIVERY_AREAS)
  area!: Area;

  @IsInt()
  @Min(1)
  totalSantim!: number;

  @IsOptional()
  @IsString()
  @Matches(/^(?:\+251|0)9\d{8}$/, {
    message: "teleBirrPhone must be an Ethiopian mobile number.",
  })
  teleBirrPhone?: string;
}
