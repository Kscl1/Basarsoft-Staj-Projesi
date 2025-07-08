using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;
using Basarsoft_Staj.Response;
using Basarsoft_Staj.DTOs;
using AutoMapper;

namespace Basarsoft_Staj.Services
{
    public class PointService : IPointService
    {
        private readonly IPointRepository _pointRepository;
        private readonly IGeometryService _geometryService;
        private readonly IMapper _mapper;

        public PointService(IMapper mapper, IPointRepository pointRepository, IGeometryService geometryService)
        {
            _mapper = mapper;
            _pointRepository = pointRepository;
            _geometryService = geometryService;
        }

        public ApiResponse<List<PointDto>> GetAllPoints()
        {
            var points = _pointRepository.GetAll();
            var pointDtos = _mapper.Map<List<PointDto>>(points);

            if (pointDtos.Count == 0)
            {
                return ApiResponse<List<PointDto>>.SuccessResult(pointDtos, "Henüz hiç nokta eklenmemiş");
            }

            return ApiResponse<List<PointDto>>.SuccessResult(pointDtos, "Tüm noktalar başarıyla getirildi");
        }

        public ApiResponse<PointDto> GetPointById(int id)
        {
            var point = _pointRepository.GetById(id);
            if (point == null)
            {
                return ApiResponse<PointDto>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }
            var pointDto = _mapper.Map<PointDto>(point);
            return ApiResponse<PointDto>.SuccessResult(pointDto, "Nokta başarıyla getirildi");
        }

        public ApiResponse<PointDto> AddPoint(PointDto PointDto)
        {
            if (PointDto == null)
            {
                return ApiResponse<PointDto>.ErrorResult("Nokta bilgisi boş olamaz");
            }

            if (!_geometryService.IsValidWKT(PointDto.WKT))
            {
                return ApiResponse<PointDto>.ErrorResult("Geçersiz WKT formatı");
            }

            try
            {
                var point = _mapper.Map<Point>(PointDto);
                point.WKT = _geometryService.NormalizeWKT(PointDto.WKT);

                var addedPoint = _pointRepository.Add(point);
                var addedPointDto = _mapper.Map<PointDto>(addedPoint);
                return ApiResponse<PointDto>.SuccessResult(addedPointDto, "Nokta başarıyla eklendi");
            }
            catch (Exception ex)
            {
                return ApiResponse<PointDto>.ErrorResult($"WKT dönüşüm hatası: {ex.Message}");
            }
        }

        public ApiResponse<PointDto> UpdatePoint(int id, PointDto PointDto)
        {
            if (PointDto == null)
            {
                return ApiResponse<PointDto>.ErrorResult("Güncellenecek nokta bilgisi boş olamaz");
            }

            if (!_geometryService.IsValidWKT(PointDto.WKT))
            {
                return ApiResponse<PointDto>.ErrorResult("Geçersiz WKT formatı");
            }

            try
            {
                var point = _mapper.Map<Point>(PointDto);
                point.WKT = _geometryService.NormalizeWKT(PointDto.WKT);

                var result = _pointRepository.Update(id, point);

                if (result == null)
                {
                    return ApiResponse<PointDto>.ErrorResult($"ID {id} ile nokta bulunamadı");
                }

                var resultDto = _mapper.Map<PointDto>(result);
                return ApiResponse<PointDto>.SuccessResult(resultDto, "Nokta başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                return ApiResponse<PointDto>.ErrorResult($"WKT dönüşüm hatası: {ex.Message}");
            }
        }

        public ApiResponse<bool> DeletePoint(int id)
        {
            var success = _pointRepository.Delete(id);

            if (!success)
            {
                return ApiResponse<bool>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            return ApiResponse<bool>.SuccessResult(true, "Nokta başarıyla silindi");
        }
    }
}