using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Services
{
    public class PointService : IPointService
    {
        private readonly IPointRepository _pointRepository;

        public PointService(IPointRepository pointRepository)
        {
            _pointRepository = pointRepository;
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

        public ApiResponse<Point> AddPoint(Point p)
        {
            if (p == null)
            {
                return ApiResponse<Point>.ErrorResult("Nokta bilgisi boş olamaz");
            }

            var addedPoint = _pointRepository.Add(p);
            return ApiResponse<Point>.SuccessResult(addedPoint, "Nokta başarıyla eklendi");
        }

        public ApiResponse<Point> UpdatePoint(int id, Point updatedPoint)
        {
            if (updatedPoint == null)
            {
                return ApiResponse<Point>.ErrorResult("Güncellenecek nokta bilgisi boş olamaz");
            }

            var result = _pointRepository.Update(id, updatedPoint);

            if (result == null)
            {
                return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            return ApiResponse<Point>.SuccessResult(result, "Nokta başarıyla güncellendi");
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