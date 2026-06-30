import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
  ) {}

  async create(userId: string, dto: CreateOrderDto): Promise<OrderDocument> {
    const order = new this.orderModel({ ...dto, user: userId });
    return order.save();
  }

  async findAll(userId: string): Promise<OrderDocument[]> {
    return this.orderModel.find({ user: userId }).exec();
  }

  async findOne(userId: string, id: string): Promise<OrderDocument> {
    const order = await this.orderModel
      .findOne({ _id: id, user: userId })
      .exec();
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateOrderDto,
  ): Promise<OrderDocument> {
    const order = await this.orderModel
      .findOneAndUpdate({ _id: id, user: userId }, dto, { new: true })
      .exec();
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async remove(userId: string, id: string): Promise<{ deleted: true }> {
    const result = await this.orderModel
      .deleteOne({ _id: id, user: userId })
      .exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return { deleted: true };
  }
}
