using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.DTOs;
using AutoMapper;

namespace Basarsoft_Staj.Services
{
    public class PointService : IPointService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IGeometryService _geometryService;
        private readonly IMapper _mapper;

        public PointService(IUnitOfWork unitOfWork, IMapper mapper, IGeometryService geometryService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _geometryService = geometryService;
        }

        public async Task<ApiResponse<List<PointDto>>> GetAllPointsAsync()
        {
            var points = await _unitOfWork.Points.GetAllAsync();
            var pointDtos = _mapper.Map<List<PointDto>>(points);
            return ApiResponse<List<PointDto>>.SuccessResult(pointDtos, "Tüm noktalar başarıyla getirildi");
        }

        public async Task<ApiResponse<PointDto>> GetPointByIdAsync(int id)
        {
            var point = await _unitOfWork.Points.GetByIdAsync(id);
            if (point == null)
            {
                return ApiResponse<PointDto>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }
            var pointDto = _mapper.Map<PointDto>(point);
            return ApiResponse<PointDto>.SuccessResult(pointDto, "Nokta başarıyla getirildi");
        }

        public async Task<ApiResponse<PointDto>> AddPointAsync(PointDto pointDto)
        {
            if (!_geometryService.IsValidWKT(pointDto.WKT))
            {
                return ApiResponse<PointDto>.ErrorResult("Geçersiz WKT formatı");
            }

            var point = _mapper.Map<Point>(pointDto);
            // Geometry alanını otomatik doldur
            point.Geometry = _geometryService.ParseWKT(pointDto.WKT);
            
            // BaseEntity alanlarını ayarla
            point.CreatedAt = DateTime.UtcNow;
            point.CreatedBy = "System"; // Bu değer authentication sisteminden gelecek
            
            await _unitOfWork.Points.AddAsync(point);
            await _unitOfWork.CompleteAsync();

            var addedPointDto = _mapper.Map<PointDto>(point);
            return ApiResponse<PointDto>.SuccessResult(addedPointDto, "Nokta başarıyla eklendi");
        }

        public async Task<ApiResponse<PointDto>> UpdatePointAsync(int id, PointDto pointDto)
        {
            if (!_geometryService.IsValidWKT(pointDto.WKT))
            {
                return ApiResponse<PointDto>.ErrorResult("Geçersiz WKT formatı");
            }

            var existingPoint = await _unitOfWork.Points.GetByIdAsync(id);
            if (existingPoint == null)
            {
                return ApiResponse<PointDto>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            _mapper.Map(pointDto, existingPoint);
            // Geometry alanını otomatik doldur
            existingPoint.Geometry = _geometryService.ParseWKT(pointDto.WKT);
            
            // Update alanlarını ayarla
            existingPoint.UpdatedAt = DateTime.UtcNow;
            existingPoint.UpdatedBy = "System"; // Bu değer authentication sisteminden gelecek
            
            await _unitOfWork.CompleteAsync();

            var updatedDto = _mapper.Map<PointDto>(existingPoint);
            return ApiResponse<PointDto>.SuccessResult(updatedDto, "Nokta başarıyla güncellendi");
        }

        public async Task<ApiResponse<bool>> DeletePointAsync(int id)
        {
            var point = await _unitOfWork.Points.GetByIdAsync(id);
            if (point == null)
            {
                return ApiResponse<bool>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            _unitOfWork.Points.Remove(point);
            await _unitOfWork.CompleteAsync();

            return ApiResponse<bool>.SuccessResult(true, "Nokta başarıyla silindi");
        }
    }
}