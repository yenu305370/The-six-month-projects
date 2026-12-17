import {
  registerDecorator,
  type ValidationArguments,
  type ValidationOptions,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
} from 'class-validator';

type PaymentRequest = {
  paymentMethod?: string;
};

const ETHIOPIAN_MOBILE_NUMBER = /^(?:\+251|0)9\d{8}$/;

@ValidatorConstraint({ name: 'isTeleBirrNumber', async: false })
class IsTeleBirrNumberConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    const paymentRequest = args.object as PaymentRequest;
    if (value === undefined || value === null) {
      return paymentRequest.paymentMethod !== 'telebirr';
    }

    return (
      typeof value === 'string' && ETHIOPIAN_MOBILE_NUMBER.test(value)
    );
  }

  defaultMessage(): string {
    return 'Enter an Ethiopian mobile number (+2519XXXXXXXX or 09XXXXXXXX); TeleBirr payments require one.';
  }
}

export function IsTeleBirrNumber(
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return (target, propertyName) => {
    registerDecorator({
      target: target.constructor,
      propertyName: propertyName.toString(),
      options: validationOptions,
      validator: IsTeleBirrNumberConstraint,
    });
  };
}
