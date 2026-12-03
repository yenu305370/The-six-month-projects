import {
  registerDecorator,
  type ValidationOptions,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isSantimAmount', async: false })
class IsSantimAmountConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return (
      typeof value === 'number' &&
      Number.isSafeInteger(value) &&
      value > 0
    );
  }

  defaultMessage(): string {
    return 'Enter a positive whole amount in santim.';
  }
}

export function IsSantimAmount(
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return (target, propertyName) => {
    registerDecorator({
      target: target.constructor,
      propertyName: propertyName.toString(),
      options: validationOptions,
      validator: IsSantimAmountConstraint,
    });
  };
}
