using FluentValidation;
using Basarsoft_Staj.DTOs;

namespace Basarsoft_Staj.Validators;

public class PolygonDtoValidator : AbstractValidator<PolygonDto>
{
    public PolygonDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Polygon adı boş olamaz.")
            .MaximumLength(100).WithMessage("Polygon adı 100 karakterden uzun olamaz.");

        RuleFor(x => x.WKT)
            .NotEmpty().WithMessage("WKT bilgisi boş olamaz.")
            .Must(BeValidPolygonWKT).WithMessage("Geçersiz WKT formatı");
    }

    private bool BeValidPolygonWKT(string wkt)
    {
        return !string.IsNullOrEmpty(wkt) &&
               wkt.StartsWith("POLYGON((") &&
               wkt.EndsWith("))") &&
               wkt.Split(',').Length >= 4; // En az 3 nokta + kapanış noktası
    }
}