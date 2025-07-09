using FluentValidation;
using Basarsoft_Staj.DTOs;

namespace Basarsoft_Staj.Validators;

public class LineDtoValidator : AbstractValidator<LineDto>
{
    public LineDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Çizgi adı boş olamaz.")
            .MaximumLength(100).WithMessage("Çizgi adı 100 karakterden uzun olamaz.");

        RuleFor(x => x.WKT)
            .NotEmpty().WithMessage("WKT bilgisi boş olamaz.")
            .Must(BeValidLineWKT).WithMessage("Geçersiz WKT formatı");
    }

    private bool BeValidLineWKT(string wkt)
    {
        return !string.IsNullOrEmpty(wkt) &&
               wkt.StartsWith("LINESTRING(") &&
               wkt.EndsWith(")") &&
               wkt.Contains(" "); // en az 2 nokta olmalı
    }
}