using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Services
{
    public class PointService : IPointService
    {
        private readonly IPointRepository _pointRepository;
        private readonly IGeometryService _geometryService;

        public PointService(IPointRepository pointRepository, IGeometryService geometryService)
        {
            _pointRepository = pointRepository;
            _geometryService = geometryService;
        }

        public ApiResponse<List<Point>> GetAllPoints()
        {
            var points = _pointRepository.GetAll();

            if (points.Count == 0)
            {
                return ApiResponse<List<Point>>.SuccessResult(points, "Henüz hiç nokta eklenmemiş");
            }

            return ApiResponse<List<Point>>.SuccessResult(points, "Tüm noktalar başarıyla getirildi");
        }

        public ApiResponse<Point> GetPointById(int id)
        {
            var point = _pointRepository.GetById(id);

            if (point == null)
            {
                return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            return ApiResponse<Point>.SuccessResult(point, "Nokta başarıyla getirildi");
        }

        public ApiResponse<Point> AddPoint(PointDto pointDto)
        {
            if (pointDto == null)
            {
                return ApiResponse<Point>.ErrorResult("Nokta bilgisi boş olamaz");
            }

          
            if (!_geometryService.IsValidWKT(pointDto.WKT))
            {
                return ApiResponse<Point>.ErrorResult("Geçersiz WKT formatı");
            }

            try
            {              
                var point = new Point
                {
                    Name = pointDto.Name,
                    WKT = _geometryService.NormalizeWKT(pointDto.WKT)
                };

                var addedPoint = _pointRepository.Add(point);
                return ApiResponse<Point>.SuccessResult(addedPoint, "Nokta başarıyla eklendi");
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult($"WKT dönüşüm hatası: {ex.Message}");
            }
        }

        public ApiResponse<Point> UpdatePoint(int id, PointDto pointDto)
        {
            if (pointDto == null)
            {
                return ApiResponse<Point>.ErrorResult("Güncellenecek nokta bilgisi boş olamaz");
            }
                     
            if (!_geometryService.IsValidWKT(pointDto.WKT))
            {
                return ApiResponse<Point>.ErrorResult("Geçersiz WKT formatı");
            }

            try
            {              
                var point = new Point
                {
                    Name = pointDto.Name,
                    WKT = _geometryService.NormalizeWKT(pointDto.WKT)
                };

                var result = _pointRepository.Update(id, point);

                if (result == null)
                {
                    return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
                }

                return ApiResponse<Point>.SuccessResult(result, "Nokta başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult($"WKT dönüşüm hatası: {ex.Message}");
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