using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.Interfaces;
using AutoMapper;

namespace Basarsoft_Staj.Services
{
    public class PolygonService : IPolygonService
    {
        private readonly IPolygonRepository _polygonRepository;
        private readonly IGeometryService _geometryService;
        private readonly IMapper _mapper;

        public PolygonService(IMapper mapper, IPolygonRepository polygonRepository, IGeometryService geometryService)
        {
            _mapper = mapper;
            _polygonRepository = polygonRepository;
            _geometryService = geometryService;
        }

        public ApiResponse<List<PolygonDto>> GetAllPolygons()
        {
            var polygons = _polygonRepository.GetAll();
            var polygonDtos = _mapper.Map<List<PolygonDto>>(polygons);
            if (polygonDtos.Count == 0)
                return ApiResponse<List<PolygonDto>>.SuccessResult(polygonDtos, "Poligonlar bulunamadı.");
            return ApiResponse<List<PolygonDto>>.SuccessResult(polygonDtos, "Tüm poligonlar başarıyla alındı.");
        }

        public ApiResponse<PolygonDto> GetPolygonById(int id)
        {
            var polygon = _polygonRepository.GetById(id);
            if (polygon == null)
                return ApiResponse<PolygonDto>.ErrorResult($"Poligon {id} bulunamadı.");
            var polygonDto = _mapper.Map<PolygonDto>(polygon);
            return ApiResponse<PolygonDto>.SuccessResult(polygonDto, "Poligon başarıyla alındı.");
        }

        public ApiResponse<PolygonDto> AddPolygon(PolygonDto polygonDto)
        {
            if (polygonDto == null)
                return ApiResponse<PolygonDto>.ErrorResult("Poligon verisi boş olamaz.");
            if (!_geometryService.IsValidWKT(polygonDto.WKT))
                return ApiResponse<PolygonDto>.ErrorResult("Geçersiz WKT formatı.");
            try
            {
                var polygon = _mapper.Map<Polygon>(polygonDto);
                polygon.WKT = _geometryService.NormalizeWKT(polygonDto.WKT);
                var addedPolygon = _polygonRepository.Add(polygon);
                var addedPolygonDto = _mapper.Map<PolygonDto>(addedPolygon);
                return ApiResponse<PolygonDto>.SuccessResult(addedPolygonDto, "Poligon başarıyla eklendi.");
            }
            catch (Exception ex)
            {
                return ApiResponse<PolygonDto>.ErrorResult($"WKT dönüştürme hatası: {ex.Message}");
            }
        }

        public ApiResponse<PolygonDto> UpdatePolygon(int id, PolygonDto polygonDto)
        {
            if (polygonDto == null)
                return ApiResponse<PolygonDto>.ErrorResult("Poligon verisi güncellenemez.");
            if (!_geometryService.IsValidWKT(polygonDto.WKT))
                return ApiResponse<PolygonDto>.ErrorResult("Geçersiz WKT formatı.");
            try
            {
                var polygon = _mapper.Map<Polygon>(polygonDto);
                polygon.WKT = _geometryService.NormalizeWKT(polygonDto.WKT);
                var result = _polygonRepository.Update(id, polygon);
                if (result == null)
                    return ApiResponse<PolygonDto>.ErrorResult($"Poligon {id} bulunamadı.");
                var resultDto = _mapper.Map<PolygonDto>(result);
                return ApiResponse<PolygonDto>.SuccessResult(resultDto, "Poligon başarıyla güncellendi.");
            }
            catch (Exception ex)
            {
                return ApiResponse<PolygonDto>.ErrorResult($"WKT dönüştürme hatası: {ex.Message}");
            }
        }

        public ApiResponse<bool> DeletePolygon(int id)
        {
            var success = _polygonRepository.Delete(id);
            if (!success)
                return ApiResponse<bool>.ErrorResult($"Poligon {id} bulunamadı.");
            return ApiResponse<bool>.SuccessResult(true, "Poligon başarıyla silindi.");
        }
    }
}
