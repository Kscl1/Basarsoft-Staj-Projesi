using Basarsoft_Staj.Models;
using Basarsoft_Staj.DTOs;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.Interfaces;
using AutoMapper;

namespace Basarsoft_Staj.Services
{
    public class PolygonService : IPolygonService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IGeometryService _geometryService;
        private readonly IMapper _mapper;

        public PolygonService(IUnitOfWork unitOfWork, IMapper mapper, IGeometryService geometryService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _geometryService = geometryService;
        }

        public async Task<ApiResponse<List<PolygonDto>>> GetAllPolygonsAsync()
        {
            var polygons = await _unitOfWork.Polygons.GetAllAsync();
            var polygonDtos = _mapper.Map<List<PolygonDto>>(polygons);
            return ApiResponse<List<PolygonDto>>.SuccessResult(polygonDtos, "Tüm poligonlar başarıyla getirildi");
        }

        public async Task<ApiResponse<PolygonDto>> GetPolygonByIdAsync(int id)
        {
            var polygon = await _unitOfWork.Polygons.GetByIdAsync(id);
            if (polygon == null)
            {
                return ApiResponse<PolygonDto>.ErrorResult($"ID {id} ile poligon bulunamadı");
            }
            var polygonDto = _mapper.Map<PolygonDto>(polygon);
            return ApiResponse<PolygonDto>.SuccessResult(polygonDto, "Poligon başarıyla getirildi");
        }

        public async Task<ApiResponse<PolygonDto>> AddPolygonAsync(PolygonDto polygonDto)
        {
            if (!_geometryService.IsValidWKT(polygonDto.WKT))
            {
                return ApiResponse<PolygonDto>.ErrorResult("Geçersiz WKT formatı");
            }

            var polygon = _mapper.Map<Polygon>(polygonDto);
            // Geometry alanını otomatik doldur
            polygon.Geometry = _geometryService.ParseWKT(polygonDto.WKT);
            
            // BaseEntity alanlarını ayarla
            polygon.CreatedAt = DateTime.UtcNow;
            polygon.CreatedBy = "System"; // Bu değer authentication sisteminden gelecek
            
            await _unitOfWork.Polygons.AddAsync(polygon);
            await _unitOfWork.CompleteAsync();

            var addedPolygonDto = _mapper.Map<PolygonDto>(polygon);
            return ApiResponse<PolygonDto>.SuccessResult(addedPolygonDto, "Poligon başarıyla eklendi");
        }

        public async Task<ApiResponse<PolygonDto>> UpdatePolygonAsync(int id, PolygonDto polygonDto)
        {
            if (!_geometryService.IsValidWKT(polygonDto.WKT))
            {
                return ApiResponse<PolygonDto>.ErrorResult("Geçersiz WKT formatı");
            }

            var existingPolygon = await _unitOfWork.Polygons.GetByIdAsync(id);
            if (existingPolygon == null)
            {
                return ApiResponse<PolygonDto>.ErrorResult($"ID {id} ile poligon bulunamadı");
            }

            _mapper.Map(polygonDto, existingPolygon);
            // Geometry alanını otomatik doldur
            existingPolygon.Geometry = _geometryService.ParseWKT(polygonDto.WKT);
            await _unitOfWork.CompleteAsync();

            var updatedDto = _mapper.Map<PolygonDto>(existingPolygon);
            return ApiResponse<PolygonDto>.SuccessResult(updatedDto, "Poligon başarıyla güncellendi");
        }

        public async Task<ApiResponse<bool>> DeletePolygonAsync(int id)
        {
            var polygon = await _unitOfWork.Polygons.GetByIdAsync(id);
            if (polygon == null)
            {
                return ApiResponse<bool>.ErrorResult($"ID {id} ile poligon bulunamadı");
            }

            _unitOfWork.Polygons.Remove(polygon);
            await _unitOfWork.CompleteAsync();

            return ApiResponse<bool>.SuccessResult(true, "Poligon başarıyla silindi");
        }
    }
}
