import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: "Day 55 Dishes API",
      endpoints: [
        "GET /api/dishes",
        "GET /api/dishes/:id",
        "GET /api/dishes?restaurantId=1",
        "POST /api/dishes",
      ],
    };
  }
}
