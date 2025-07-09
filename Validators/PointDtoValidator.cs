using FluentValidation;
using Basarsoft_Staj.DTOs;

namespace Basarsoft_Staj.Validators;

public class PointDtoValidator : AbstractValidator<PointDto>
{
    public PointDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Nokta adı boş olamaz")
            .MaximumLength(100).WithMessage("Nokta adı 100 karakterden uzun olamaz");
            
        RuleFor(x => x.WKT)
            .NotEmpty().WithMessage("WKT bilgisi boş olamaz")
            .Must(BeValidWKT).WithMessage("Geçersiz WKT formatı");
    }
    
    private bool BeValidWKT(string wkt)
    {
        return !string.IsNullOrEmpty(wkt) && 
               wkt.StartsWith("POINT(") && 
               wkt.EndsWith(")");
    }
}