using AutoMapper;
using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;

namespace Basarsoft_Staj.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<PointDto, Point>();
            CreateMap<Point, PointDto>();
        }
    }
}