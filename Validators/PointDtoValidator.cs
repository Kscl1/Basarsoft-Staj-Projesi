using FluentValidation;
using Basarsoft_Staj.DTOs;

namespace Basarsoft_Staj.Validators;

public class PointDtoValidator : AbstractValidator<PointDto>
{
    public PointDtoValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nokta adı boş olamaz");
        RuleFor(x => x.WKT).NotEmpty().WithMessage("WKT bilgisi boş olamaz");
    }
}